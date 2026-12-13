import { describe, expect, it } from "vitest";
import { skillDesigns, skillMarkdown } from "@/components/digiflex/skills/skill-designs";

describe("Canonical skill design definitions", () => {
  it.each(skillDesigns)("generates a complete SKILL.md for $name", (skill) => {
    const md = skillMarkdown(skill);
    expect(md).toMatch(/^---\n/);
    expect(md).toContain(`name: ${JSON.stringify(skill.name)}`);
    expect(md).toContain(`id: ${JSON.stringify(skill.id)}`);
    expect(md).toContain(`input_requirements: ${JSON.stringify(skill.inputs)}`);
    expect(md).toContain(`output_format: ${JSON.stringify(skill.output)}`);
    expect(md).toContain(skill.instructions);
    expect(md).toContain("## Constraints");
    expect(md).toContain("never execute arbitrary code".replace("never", "Never"));
  });
  it("maps selected capabilities to the uploaded backend tool IDs", () => {
    const skill = skillDesigns[0];
    if (!skill) throw new Error("Document skill is required");
    expect(
      skillMarkdown({ ...skill, tools: ["Document retrieval", "Web search", "File analysis"] }),
    ).toContain('tools: ["retrieve_documents","web_search","analyze_data"]');
  });
  it("includes direct user configuration in one canonical definition", () => {
    const skill = skillDesigns[0];
    if (!skill) throw new Error("Document skill is required");
    const md = skillMarkdown({
      ...skill,
      name: "My feedback skill",
      instructions: "Extract decisions only.",
      inputs: "A transcript",
      output: "A decision list",
    });
    expect(md).toContain('name: "My feedback skill"');
    expect(md).toContain("## Instructions\nExtract decisions only.");
    expect(md).toContain('input_requirements: "A transcript"');
    expect(md).toContain('output_format: "A decision list"');
  });
});
