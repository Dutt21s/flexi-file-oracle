import { defineTool } from "@lovable.dev/mcp-js";
import { failed, LOAD_FAILED, READ_ONLY } from "../result";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_chats",
  title: "List chats",
  description: "List the signed-in person's most recent DigiFlex-AI conversations, newest first, with the ID needed to read each one.",
  inputSchema: {},
  annotations: READ_ONLY,
  handler: async (_args, ctx) => {
    if (!ctx.isAuthenticated()) return failed("Not authenticated");
    const { data, error } = await supabaseForUser(ctx)
      .from("workspace_threads").select("thread_id, title, created_at").order("created_at", { ascending: false }).limit(100);
    if (error) return failed(LOAD_FAILED);
    const chats = (data ?? []).map((row) => ({ id: String(row.thread_id), title: String(row.title), created_at: String(row.created_at) }));
    return { content: [{ type: "text", text: chats.length ? JSON.stringify(chats) : "No chats are linked to this account yet." }], structuredContent: { chats } };
  },
});
