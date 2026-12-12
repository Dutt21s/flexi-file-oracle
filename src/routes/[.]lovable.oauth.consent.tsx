import { createFileRoute, redirect, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { linkWorkspace } from "@/lib/account-link";

export const Route = createFileRoute("/.lovable/oauth/consent")({
  // SSR has no browser session and would redirect signed-in users.
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({
    authorization_id: typeof s["authorization_id"] === "string" ? s["authorization_id"] : "",
  }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("This connection request is missing or has expired. Start again from your assistant.");
    const { data } = await supabase.auth.getSession();
    const next = location.pathname + location.searchStr;
    if (!data.session) throw redirect({ to: "/login", search: { next } });
    return { email: data.session.user.email ?? null };
  },
  loader: async ({ location, context }) => {
    const authorizationId = new URLSearchParams(location.searchStr).get("authorization_id") ?? "";
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
    if (error) throw error;
    const immediate = "redirect_url" in data ? data.redirect_url : undefined;
    if (immediate && !("client" in data)) throw redirect({ href: immediate });
    return { details: data, email: context.email };
  },
  head: () => ({ meta: [{ title: "Connect an assistant — DigiFlex-AI" }, { name: "robots", content: "noindex" }] }),
  component: Consent,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">This connection request couldn't be opened</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error instanceof Error ? error.message : "Please start again from your assistant."}</p>
      </div>
    </main>
  ),
});

function Consent() {
  const { details, email } = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const client = "client" in details ? details.client : undefined;
  const clientName = client?.name || "An assistant";
  const redirectHost = (() => {
    try { return "redirect_uri" in details && details.redirect_uri ? new URL(details.redirect_uri).host : ""; } catch { return ""; }
  })();

  async function decide(approve: boolean) {
    setBusy(true);
    setError("");
    try {
      // Approving links this browser's chats to the account, so the assistant can find them.
      if (approve) await linkWorkspace();
      const { data, error: failure } = approve
        ? await supabase.auth.oauth.approveAuthorization(authorization_id)
        : await supabase.auth.oauth.denyAuthorization(authorization_id);
      if (failure) throw failure;
      const target = data?.redirect_url;
      if (!target) throw new Error("The connection could not be completed. Please start again from your assistant.");
      window.location.href = target;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground py-10">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xs">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Connect {clientName} to DigiFlex-AI</h1>
        <p className="mt-2 text-sm text-muted-foreground">This lets {clientName} use DigiFlex-AI as you.</p>
        <dl className="mt-5 grid gap-3 text-sm">
          <div><dt className="text-muted-foreground">Signed in as</dt><dd className="font-medium text-foreground">{email ?? "your account"}</dd></div>
          {redirectHost && <div><dt className="text-muted-foreground">Request from</dt><dd className="font-medium text-foreground">{redirectHost}</dd></div>}
        </dl>
        <h2 className="mt-5 text-sm font-medium text-foreground">It will be able to</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Read the chats, files and saved tasks in this browser, which will be linked to your account</li>
          <li>See your basic profile and email address</li>
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">It cannot change or delete anything, and it cannot see anyone else's data.</p>
        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Button disabled={busy} onClick={() => void decide(true)}>Approve</Button>
          <Button className="hover:bg-foreground/5 hover:text-foreground" variant="outline" disabled={busy} onClick={() => void decide(false)}>Cancel connection</Button>
        </div>
      </div>
    </main>
  );
}
