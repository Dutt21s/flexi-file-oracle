import { describe, expect, it } from "vitest";
import { approvedArguments, approvalInput, chatInput, cleanReasoning, chunkDocument, MAX_TASK_STEPS, normalizeEntity, taskInput } from "../lib/workspace-rules";

describe("Migrated source behavior", () => {
  it("requires approval before using original tool arguments", () => { expect(approvedArguments("approve", { query: "source" })).toEqual({query:"source"}); });
  it("uses user edited tool arguments", () => { expect(approvedArguments("edit", { query: "source" }, { query: "edited" })).toEqual({query:"edited"}); });
  it("skipping never executes tool arguments", () => { expect(approvedArguments("skip", { query: "source" })).toBeNull(); });
  it("rejects invalid tool approval actions", () => { expect(approvalInput.safeParse({thread_id:"a",action:"execute"}).success).toBe(false); });
  it("hides complete and incomplete reasoning blocks", () => { expect(cleanReasoning("<think>private reasoning</think>Answer")).toBe("Answer"); expect(cleanReasoning("<think>private reasoning")).toBe(""); });
  it("rejects empty chat requests", () => { expect(chatInput.safeParse({thread_id:"00000000-0000-4000-8000-000000000001",message:"  "}).success).toBe(false); });
  it("requires a named reusable task with instructions", () => { expect(taskInput.safeParse({name:"",summary:"",instructions:"",schema_def:{}}).success).toBe(false); });
  it("preserves the six-step private task loop limit", () => { expect(MAX_TASK_STEPS).toBe(6); });
  it("keeps overlapping document context", () => { const text="A".repeat(4000)+"B".repeat(3000); const chunks=chunkDocument(text); expect(chunks[0]?.length).toBe(4000); expect(chunks[1]?.slice(0,800)).toBe("A".repeat(800)); expect(chunkDocument("")).toEqual([]); });
  it("collapses whitespace and case in graph entity identities", () => { expect(normalizeEntity("  Product   Manager ")).toBe("product manager"); });
});
