import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { failed, LOAD_FAILED, READ_ONLY } from "../result";
import { supabaseForUser } from "../supabase";

const stored = z.array(z.object({ role: z.string(), content: z.string().nullish(), tool_calls: z.unknown().optional() }));
const MAX_MESSAGES = 100;
const MAX_CHARS = 4000;

export default defineTool({
  name: "get_chat",
  title: "Read a chat",
  description: "Read the messages of one of the signed-in person's conversations. Use an ID from list_chats.",
  inputSchema: { chat_id: z.string().uuid().describe("Conversation ID from list_chats.") },
  annotations: READ_ONLY,
  handler: async ({ chat_id }, ctx) => {
    if (!ctx.isAuthenticated()) return failed("Not authenticated");
    const { data, error } = await supabaseForUser(ctx)
      .from("workspace_threads").select("title, messages").eq("thread_id", chat_id).limit(1).maybeSingle();
    if (error) return failed(LOAD_FAILED);
    if (!data) return failed("No chat with that ID is linked to this account.");
    const parsed = stored.safeParse(data.messages);
    // Only what the person sees in the app: their messages and the assistant's replies.
    const visible = (parsed.success ? parsed.data : [])
      .filter((m) => m.role === "user" || (m.role === "assistant" && m.tool_calls === undefined))
      .map((m) => ({ role: m.role, content: (m.content ?? "").slice(0, MAX_CHARS) }));
    const messages = visible.slice(-MAX_MESSAGES);
    const chat = { id: chat_id, title: String(data.title), messages, earlier_messages_omitted: visible.length - messages.length };
    return { content: [{ type: "text", text: JSON.stringify(chat) }], structuredContent: { chat } };
  },
});
