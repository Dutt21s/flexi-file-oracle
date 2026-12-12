import { useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";

const providerButton =
  "inline-flex h-11 w-full items-center justify-center gap-[10px] rounded-md border border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] transition-colors hover:bg-[#F2F2F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

/** Sign-in choices. `next` is a validated same-origin path to return to afterwards. */
export function SignInButtons({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    // Return through the public sign-in page, which continues to `next` once the session is ready.
    const redirect_uri = new URL(`/login?next=${encodeURIComponent(next)}`, window.location.origin).href;
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri });
    if (result.error) {
      setError("Sign-in didn't complete. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3">
      <button type="button" className={providerButton} disabled={busy} onClick={() => void signIn("google")}>
        <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
        Continue with Google
      </button>
      <button type="button" className={providerButton} disabled={busy} onClick={() => void signIn("lovable")}>
        <LovableMark className="size-[18px]" />
        Continue with Lovable
      </button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
