import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SignInButtons } from "@/components/auth/SignInButtons";
import { Button } from "@/components/ui/button";
import { useAuthSession } from "@/hooks/use-auth-session";
import { supabase } from "@/integrations/supabase/client";
import { getLinkStatus, linkWorkspace, unlinkWorkspace, type LinkStatus } from "@/lib/account-link";

export const Route = createFileRoute("/connect")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Connect an assistant — DigiFlex-AI" },
      { name: "description", content: "Let an assistant such as ChatGPT or Claude read your own DigiFlex-AI chats, files and tasks." },
      { property: "og:title", content: "Connect an assistant — DigiFlex-AI" },
      { property: "og:description", content: "Let an assistant such as ChatGPT or Claude read your own DigiFlex-AI chats, files and tasks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Connect,
});

function Connect() {
  const { session, ready } = useAuthSession();
  const userId = session?.user.id;
  const [status, setStatus] = useState<LinkStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const address = `${window.location.origin}/mcp`;

  useEffect(() => {
    setStatus(null);
    if (!userId) return;
    let active = true;
    getLinkStatus().then((s) => { if (active) setStatus(s); }, (e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [userId]);

  async function change(action: () => Promise<LinkStatus>) {
    setBusy(true);
    setError("");
    try { setStatus(await action()); } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong. Please try again."); }
    setBusy(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground py-10">
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-xs">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Connect an assistant</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Let an assistant such as ChatGPT or Claude read your DigiFlex-AI chats, files and saved tasks. It can only read them, and only yours.
        </p>

        {!ready ? <p className="mt-6 text-sm text-muted-foreground" role="status">One moment…</p> : !session ? (
          <section className="mt-6" aria-labelledby="connect-step-signin">
            <h2 id="connect-step-signin" className="text-sm font-medium text-foreground">Sign in first</h2>
            <p className="mb-4 mt-1 text-sm text-muted-foreground">You can keep chatting without an account. Signing in is only needed for this.</p>
            <SignInButtons next="/connect" />
          </section>
        ) : (
          <>
            <p className="mt-6 text-sm text-muted-foreground">Signed in as <span className="font-medium text-foreground">{session.user.email ?? "your account"}</span></p>

            <section className="mt-5 rounded-lg border border-border p-4" aria-labelledby="connect-step-link">
              <h2 id="connect-step-link" className="text-sm font-medium text-foreground">1. Link this browser's chats</h2>
              {!status && !error && <p className="mt-2 text-sm text-muted-foreground" role="status">Checking…</p>}
              {status?.linked && <>
                <p className="mt-2 text-sm text-muted-foreground">The chats, files and tasks in this browser are linked to your account.</p>
                <Button className="mt-3 hover:bg-foreground/5 hover:text-foreground" variant="outline" size="sm" disabled={busy} onClick={() => void change(unlinkWorkspace)}>Unlink</Button>
              </>}
              {status && !status.linked && status.linkedElsewhere && <p className="mt-2 text-sm text-muted-foreground">This browser's chats are already linked to a different account. Sign in with that account to manage them.</p>}
              {status && !status.linked && !status.linkedElsewhere && <>
                <p className="mt-2 text-sm text-muted-foreground">Your chats live in this browser. Link them to your account so a connected assistant can find them.</p>
                <Button className="mt-3" size="sm" disabled={busy} onClick={() => void change(linkWorkspace)}>Link this browser's chats</Button>
              </>}
            </section>

            <section className="mt-4 rounded-lg border border-border p-4" aria-labelledby="connect-step-address">
              <h2 id="connect-step-address" className="text-sm font-medium text-foreground">2. Add DigiFlex-AI in your assistant</h2>
              <p className="mt-2 text-sm text-muted-foreground">In your assistant's connector settings, add a custom connector with this address, then approve the request that opens.</p>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <code className="min-w-0 truncate rounded-md bg-foreground/5 px-3 py-2 text-xs text-foreground">{address}</code>
                <Button className="hover:bg-foreground/5 hover:text-foreground" variant="outline" size="sm" onClick={() => { void navigator.clipboard.writeText(address).then(() => setCopied(true)); }}>{copied ? "Copied" : "Copy"}</Button>
              </div>
            </section>
          </>
        )}

        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">Back to chat</Link>
          {session && <Button className="hover:bg-foreground/5 hover:text-foreground" variant="ghost" size="sm" onClick={() => void supabase.auth.signOut()}>Sign out</Button>}
        </div>
      </div>
    </main>
  );
}
