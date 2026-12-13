import { describe, expect, it } from "vitest";
import { approvedArguments, approvalInput, chatInput, cleanReasoning, chunkDocument, MAX_TASK_STEPS, mergeGraphAliases, normalizeEntity, taskInput, threadActivity } from "../lib/workspace-rules";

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
  it("deduplicates confirmed same-type graph aliases without losing relationships", () => {
    const result=mergeGraphAliases([{id:"ibm",label:"IBM",type:"Company"},{id:"international business machines",label:"International Business Machines",type:"Company"},{id:"person",label:"Person",type:"Person"}],[{source:"international business machines",target:"person",label:"employs"}],[{from:"international business machines",to:"ibm"},{from:"person",to:"ibm"}]);
    expect(result.nodes.map((node) => node.id)).toEqual(["ibm","person"]);
    expect(result.edges).toEqual([{source:"ibm",target:"person",label:"employs"}]);
  });
  it("collapses whitespace and case in graph entity identities", () => { expect(normalizeEntity("  Product   Manager ")).toBe("product manager"); });
  it("rebuilds a reopened conversation's tools and attached files from its saved history", () => {
    const call=(id:string,name:string,args:object)=>({id,type:"function",function:{name,arguments:JSON.stringify(args)}});
    const activity=threadActivity([
      {role:"user",content:"📎 Uploaded 'report.pdf' to this conversation."},
      {role:"user",content:"📎 Uploaded 'report.pdf' to this conversation."},
      {role:"user",content:"Summarise it"},
      {role:"assistant",content:"",tool_calls:[call("a","retrieve_documents",{query:"summary"})]},
      {role:"tool",tool_call_id:"a",content:"passages"},
      {role:"assistant",content:"",tool_calls:[call("b","web_search",{query:"news"})]},
      {role:"tool",tool_call_id:"b",content:"The user skipped this tool. Answer without it; do not claim to have used it."},
      {role:"assistant",content:"",tool_calls:[call("c","run_task",{task_name:"Brief",user_input:"x"})]},
    ]);
    expect(activity.input_files).toEqual(["report.pdf"]);
    expect(activity.tools).toEqual([
      {id:"a",name:"retrieve_documents",detail:"summary",status:"used"},
      {id:"b",name:"web_search",detail:"news",status:"skipped"},
      {id:"c",name:"run_task",detail:"Brief",status:"waiting"},
    ]);
  });
  it("never invents a plan, skills or generated files that were not recorded", () => {
    const activity=threadActivity([{role:"user",content:"Plan my week using the writing skill and make a file"},{role:"assistant",content:"Here is a plan"}]);
    expect([activity.plan,activity.skills,activity.output_files,activity.tools]).toEqual([[],[],[],[]]);
  });
});
