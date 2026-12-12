import { createFileRoute } from "@tanstack/react-router";
const handle = async ({ request }: { request: Request }) => {
  const { handleWorkspaceRequest } = await import("../../lib/workspace.server");
  return handleWorkspaceRequest(request);
};
export const Route = createFileRoute("/api/$")({ server: { handlers: { GET: handle, POST: handle, PUT: handle, DELETE: handle } } });
