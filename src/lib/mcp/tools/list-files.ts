import { defineTool } from "@lovable.dev/mcp-js";
import { failed, LOAD_FAILED, READ_ONLY } from "../result";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_files",
  title: "List files",
  description: "List the files the signed-in person has uploaded to their DigiFlex-AI space, newest first.",
  inputSchema: {},
  annotations: READ_ONLY,
  handler: async (_args, ctx) => {
    if (!ctx.isAuthenticated()) return failed("Not authenticated");
    const { data, error } = await supabaseForUser(ctx)
      .from("workspace_documents").select("filename, uploaded_at").order("uploaded_at", { ascending: false }).limit(100);
    if (error) return failed(LOAD_FAILED);
    const files = (data ?? []).map((row) => ({ filename: String(row.filename), uploaded_at: String(row.uploaded_at) }));
    return { content: [{ type: "text", text: files.length ? JSON.stringify(files) : "No files are linked to this account yet." }], structuredContent: { files } };
  },
});
