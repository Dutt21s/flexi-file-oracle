import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { failed, LOAD_FAILED, READ_ONLY } from "../result";
import { supabaseForUser } from "../supabase";

const PAGE_CHARS = 20000;

export default defineTool({
  name: "read_file",
  title: "Read a file",
  description: "Read the text of one uploaded file, in pages of up to 20,000 characters. Use a filename from list_files.",
  inputSchema: {
    filename: z.string().min(1).max(250).describe("Exact filename from list_files."),
    offset: z.number().int().min(0).max(50_000_000).optional().describe("Character position to start from; use next_offset from the previous page. Defaults to 0."),
  },
  annotations: READ_ONLY,
  handler: async ({ filename, offset }, ctx) => {
    if (!ctx.isAuthenticated()) return failed("Not authenticated");
    const { data, error } = await supabaseForUser(ctx)
      .from("workspace_documents").select("filename, content").eq("filename", filename).order("uploaded_at", { ascending: false }).limit(1).maybeSingle();
    if (error) return failed(LOAD_FAILED);
    if (!data) return failed("No file with that name is linked to this account.");
    const text = String(data.content);
    const start = offset ?? 0;
    const page = text.slice(start, start + PAGE_CHARS);
    const end = start + page.length;
    const file = { filename: String(data.filename), text: page, total_characters: text.length, next_offset: end < text.length ? end : null };
    return { content: [{ type: "text", text: page || "This file has no readable text at that position." }], structuredContent: { file } };
  },
});
