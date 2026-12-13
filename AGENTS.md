<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->


## DigiFlex-AI migration architecture
- Preserve the imported interface in `src/components/digiflex`; the home route lazy-loads it behind ClientOnly because markdown sanitization and document parsing require browser APIs.
- Keep the target TanStack versions pinned; source Python is reimplemented in `src/lib/workspace.server.ts` because deployed apps cannot run Python services.
- App API contracts stay under `/api/*`; only non-private health checks use `/api/public/*` so external checks remain reachable.
- Workspace identities are generated server-side and held in encrypted HTTP-only cookies; all privileged Cloud queries scope to the verified workspace, never a client-sent owner ID.
- App writes to workspace tables stay server-side with the service role after verifying the workspace cookie; signed-in accounts get column-limited SELECT only, through `workspace_members` RLS, because the app itself has no required accounts.
- Link a workspace to an account only in `/api/account/*`, which requires both the workspace cookie and a verified sign-in token; one workspace maps to one account (`linkDecision`) so a shared browser cannot hand data to a second account.
- The MCP server lives in `src/lib/mcp` (one tool per file) and reads only via `supabaseForUser` under RLS; never import the service-role client there, and never hand-edit the generated `src/routes/mcp.ts` or `[.well-known]` routes.
- Declare `@lovable.dev/mcp-js` as a direct dependency because the app and Vite configuration import it; platform-linked packages alone are not sufficient for builds.
- Every sign-in path returns through `/login?next=` validated by `oauthReturnPath`, so an assistant's consent request survives sign-in.
- Browser-assistant (WebMCP) tools register with `useWebMCP` in the component owning the controls and wrap `execute` in `runWebMCPTool`; keep them out of `defineMcp`.
- Declare `use-webmcp-tool` as a direct dependency because chat imports its hook; keep the hook's no-op behavior in browsers without WebMCP.
- Keep Groq on its linked connector gateway with the original model; optional OpenAI/Neo4j remain conditional integrations rather than silent provider replacements.
- Use the AI Gateway SDK and its native default embedding vectors for Cloud semantic retrieval; index new passages in Cloud and cascade-delete them with documents because Python FAISS artifacts are not portable.
- Record pending source capabilities in `.lovable/migrate-external-project/ledger.json`; never treat missing exports, OCR, graph credentials, or blocked web search as verified migration outcomes.
- Scope chat appearance tokens and overrides to `.app-shell` in `src/styles.css` so chat styling does not alter the separate landing interface.
- Use Radix Dialog, DropdownMenu, Popover and Tabs for chat overlays and selectors so keyboard handling, dismissal and focus restoration remain library-managed.
- Search chats via the service-role-only `search_workspace_chats` function after workspace verification; filter visible messages in SQL and return paged snippets, never whole histories.

- Agent Skills design screens live in `src/components/digiflex/skills`, lazy-loaded behind ClientOnly; definitions are explicitly design examples until the external skill API is connected.
- Keep skill execution, persistence and publishing disabled without a verified backend contract; never simulate successful execution or persisted drafts.

- Consume `skill_selected` only from actual chat SSE events and clear its transient indicator between executions; never infer skill use from keywords in the frontend.
- Derive the chat activity panel from saved thread history via `threadActivity` and `GET /api/threads/:id/activity`, so reopened chats match live ones; sections the backend does not record stay empty rather than inferred.
