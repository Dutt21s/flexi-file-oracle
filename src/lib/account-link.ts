import { supabase } from "@/integrations/supabase/client";

export type LinkStatus = { linked: boolean; linkedElsewhere: boolean };

// The server checks both the sign-in and this browser's workspace before changing a link.
async function call(method: "GET" | "POST" | "DELETE", path: string): Promise<LinkStatus> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Please sign in first.");
  const opened = await fetch("/api/session", { method: "POST", headers: { "X-DigiFlex-Request": "1" } });
  if (!opened.ok) throw new Error("Your private workspace could not open. Please refresh and try again.");
  const res = await fetch(path, { method, headers: { "X-DigiFlex-Request": "1", Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error((await res.text().catch(() => "")).slice(0, 300) || "Something went wrong. Please try again.");
  return (await res.json()) as LinkStatus;
}

export const getLinkStatus = () => call("GET", "/api/account");
export const linkWorkspace = () => call("POST", "/api/account/link");
export const unlinkWorkspace = () => call("DELETE", "/api/account/link");
