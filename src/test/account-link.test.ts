import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { linkDecision } from "@/lib/workspace-rules";

describe("linking a workspace to an account", () => {
  it("links a workspace nobody has claimed", () => {
    expect(linkDecision(null, "user-a")).toBe("link");
  });
  it("keeps a workspace with the one account that linked it", () => {
    expect(linkDecision("user-a", "user-a")).toBe("already");
    expect(linkDecision("user-a", "user-b")).toBe("refused");
  });
});

describe("returning after sign-in", () => {
  it("keeps the assistant's connection request intact", () => {
    expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc")).toBe("/.lovable/oauth/consent?authorization_id=abc");
  });
  it("never sends people to another site", () => {
    for (const value of ["https://evil.example", "//evil.example", "/\\evil.example", "/ok\u0000", 42, undefined]) {
      expect(oauthReturnPath(value)).toBe("/");
    }
  });
});
