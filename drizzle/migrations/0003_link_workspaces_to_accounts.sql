CREATE TABLE public.workspace_members (
  workspace_id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  linked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workspace_members_user ON public.workspace_members (user_id, workspace_id);
GRANT SELECT ON public.workspace_members TO authenticated;
GRANT ALL ON public.workspace_members TO service_role;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read their own workspace links" ON public.workspace_members
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

GRANT SELECT (workspace_id, thread_id, title, messages, created_at) ON public.workspace_threads TO authenticated;
GRANT SELECT (workspace_id, filename, content, uploaded_at) ON public.workspace_documents TO authenticated;
GRANT SELECT (workspace_id, name, summary, instructions, created_at) ON public.workspace_tasks TO authenticated;

CREATE POLICY "Members read chats in linked workspaces" ON public.workspace_threads
  FOR SELECT TO authenticated
  USING (workspace_id IN (SELECT workspace_id FROM public.workspace_members WHERE user_id = (select auth.uid())));
CREATE POLICY "Members read files in linked workspaces" ON public.workspace_documents
  FOR SELECT TO authenticated
  USING (workspace_id IN (SELECT workspace_id FROM public.workspace_members WHERE user_id = (select auth.uid())));
CREATE POLICY "Members read tasks in linked workspaces" ON public.workspace_tasks
  FOR SELECT TO authenticated
  USING (workspace_id IN (SELECT workspace_id FROM public.workspace_members WHERE user_id = (select auth.uid())));