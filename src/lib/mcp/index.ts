import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getChatTool from "./tools/get-chat";
import listChatsTool from "./tools/list-chats";
import listFilesTool from "./tools/list-files";
import listTasksTool from "./tools/list-tasks";
import readFileTool from "./tools/read-file";

// Vite inlines the stable ref; the published SUPABASE_URL may be a proxy, which issuer matching rejects.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "project-revival",
  title: "Project Revival",
  version: "0.1.0",
  instructions:
    "Read-only access to the signed-in person's own DigiFlex-AI workspace: their conversations, uploaded files and saved reusable tasks. List first, then read an item by its ID or filename. Nothing can be changed or deleted.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listChatsTool, getChatTool, listFilesTool, readFileTool, listTasksTool],
});
