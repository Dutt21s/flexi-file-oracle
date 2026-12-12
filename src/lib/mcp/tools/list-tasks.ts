import { defineTool } from "@lovable.dev/mcp-js";
import { failed, LOAD_FAILED, READ_ONLY } from "../result";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_tasks",
  title: "List saved tasks",
  description: "List the reusable tasks the signed-in person has saved in DigiFlex-AI, with each task's summary and instructions.",
  inputSchema: {},
  annotations: READ_ONLY,
  handler: async (_args, ctx) => {
    if (!ctx.isAuthenticated()) return failed("Not authenticated");
    const { data, error } = await supabaseForUser(ctx)
      .from("workspace_tasks").select("name, summary, instructions, created_at").order("created_at", { ascending: false }).limit(100);
    if (error) return failed(LOAD_FAILED);
    const tasks = (data ?? []).map((row) => ({ name: String(row.name), summary: String(row.summary), instructions: String(row.instructions).slice(0, 4000), created_at: String(row.created_at) }));
    return { content: [{ type: "text", text: tasks.length ? JSON.stringify(tasks) : "No saved tasks are linked to this account yet." }], structuredContent: { tasks } };
  },
});
