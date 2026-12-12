import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { SignInButtons } from "@/components/auth/SignInButtons";
import { useAuthSession } from "@/hooks/use-auth-session";
import { oauthReturnPath } from "@/lib/oauth-return-path";

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { next?: string } =>
    typeof s["next"] === "string" ? { next: oauthReturnPath(s["next"]) } : {},
  head: () => ({
    meta: [
      { title: "Sign in — DigiFlex-AI" },
      { name: "description", content: "Sign in to connect an assistant to your DigiFlex-AI chats, files and tasks." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Sign in — DigiFlex-AI" },
      { property: "og:description", content: "Sign in to connect an assistant to your DigiFlex-AI chats, files and tasks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const search = Route.useSearch();
  const next = search.next ?? "/connect";
  const { session, ready } = useAuthSession();
  const router = useRouter();

  useEffect(() => {
    if (session) void router.navigate({ href: next, replace: true });
  }, [session, next, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground py-10">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-xs">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Sign in to DigiFlex-AI</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Signing in is optional. It's only needed to connect an assistant to your own chats, files and tasks.
        </p>
        <div className="mt-6">
          {!ready || session ? <p className="text-sm text-muted-foreground" role="status">One moment…</p> : <SignInButtons next={next} />}
        </div>
        <Link to="/" className="mt-6 inline-block text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Back to chat
        </Link>
      </div>
    </main>
  );
}
