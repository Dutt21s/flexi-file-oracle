import { z } from "zod";

export const messageSchema = z.object({ role: z.enum(["user", "assistant", "system", "tool"]), content: z.string(), tool_call_id: z.string().optional(), tool_calls: z.array(z.any()).optional() });
export const fieldSchema = z.object({ _id: z.string().default(""), name: z.string(), type: z.enum(["string", "integer", "number", "boolean"]), description: z.string().default("") });
export const taskSchema = z.object({ is_list: z.boolean().default(false), fields: z.array(fieldSchema).default([]), extra_fields: z.array(fieldSchema).default([]) });
export const taskInput = z.object({ name: z.string().trim().min(1).max(120), summary: z.string().max(2000), instructions: z.string().min(1).max(30000), schema_def: taskSchema });
export const chatInput = z.object({ thread_id: z.string().uuid(), message: z.string().trim().min(1).max(30000) });
export const approvalInput = z.object({ thread_id: z.string().uuid(), action: z.enum(["approve", "edit", "skip"]), args: z.record(z.string(), z.unknown()).optional() });
export function cleanReasoning(text: string) { return text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/<think>[\s\S]*$/, "").trimStart(); }
export function chunkDocument(text: string) {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += 3200) chunks.push(text.slice(i, i + 4000));
  return chunks;
}
export function approvedArguments(action: "approve" | "edit" | "skip", original: Record<string, unknown>, edited?: Record<string, unknown>) {
  return action === "skip" ? null : action === "edit" ? edited ?? {} : original;
}
export function normalizeEntity(name: string) { return name.trim().replace(/\s+/g, " ").toLowerCase(); }
export const MAX_TASK_STEPS = 6;

export function mergeGraphAliases(nodes: { id: string; label: string; type: string }[], edges: { source: string; target: string; label: string }[], aliases: { from: string; to: string }[]) {
  const byId = new Map(nodes.map((node) => [node.id,node]));
  const mapping = new Map<string,string>();
  for (const alias of aliases) {
    const from = byId.get(alias.from); const to = byId.get(alias.to);
    if (from && to && from.type.toLowerCase() === to.type.toLowerCase() && alias.from !== alias.to && !mapping.has(alias.to)) mapping.set(alias.from,alias.to);
  }
  const resolve = (id: string) => mapping.get(id) ?? id;
  const resultEdges = new Map<string,{source:string;target:string;label:string}>();
  for (const edge of edges) {
    const next = {...edge,source:resolve(edge.source),target:resolve(edge.target)};
    if (byId.has(next.source) && byId.has(next.target)) resultEdges.set(JSON.stringify(next),next);
  }
  return {nodes:nodes.filter((node) => !mapping.has(node.id)),edges:[...resultEdges.values()]};
}

/** A workspace belongs to at most one account: the first account to link it keeps it. */
export function linkDecision(linkedUserId: string | null, userId: string): "link" | "already" | "refused" {
  if (!linkedUserId) return "link";
  return linkedUserId === userId ? "already" : "refused";
}

const FILE_NOTE = /^📎 Uploaded '(.+)' to this conversation\.$/;
const SKIPPED_TOOL = "The user skipped this tool.";
/** Rebuilds the conversation's activity panel from its saved history, so it reads the same when a chat is reopened. */
export function threadActivity(messages: z.infer<typeof messageSchema>[]) {
  const results = new Map<string, string>();
  for (const m of messages) if (m.role === "tool" && m.tool_call_id) results.set(m.tool_call_id, m.content);
  const tools: { id: string; name: string; detail: string; status: "used" | "skipped" | "waiting" }[] = [];
  const input_files: string[] = [];
  for (const m of messages) {
    if (m.role === "user") {
      const filename = FILE_NOTE.exec(m.content)?.[1];
      if (filename && !input_files.includes(filename)) input_files.push(filename);
    }
    if (m.role !== "assistant") continue;
    for (const call of m.tool_calls ?? []) {
      const parsed = z.object({ id: z.string(), function: z.object({ name: z.string(), arguments: z.string() }) }).safeParse(call);
      if (!parsed.success) continue;
      let args: Record<string, unknown> = {};
      try { args = z.record(z.string(), z.unknown()).parse(JSON.parse(parsed.data.function.arguments)); } catch { /* unreadable arguments still count as a tool call */ }
      const detail = args["query"] ?? args["task_name"];
      const result = results.get(parsed.data.id);
      tools.push({ id: parsed.data.id, name: parsed.data.function.name, detail: typeof detail === "string" ? detail.slice(0, 200) : "", status: result === undefined ? "waiting" : result.startsWith(SKIPPED_TOOL) ? "skipped" : "used" });
    }
  }
  // Plans, skills and generated files are not recorded by this backend yet; they stay empty rather than being guessed.
  return { plan: [] as { text: string; status: "pending" | "active" | "done" }[], skills: [] as { name: string }[], tools, input_files, output_files: [] as { filename: string; url?: string }[] };
}
