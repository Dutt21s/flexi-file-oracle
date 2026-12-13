import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
const Skills = lazy(() => import("../components/digiflex/skills/SkillsWorkspace"));
export const Route = createFileRoute("/skills_/new")({
  head: () => ({
    meta: [
      { title: "Create a skill — DigiFlex-AI" },
      {
        name: "description",
        content: "Configure instructions, capabilities and outputs in a simple skill builder.",
      },
      { property: "og:title", content: "Create a skill — DigiFlex-AI" },
      {
        property: "og:description",
        content: "Design a custom skill with a canonical SKILL.md definition.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <ClientOnly>
      <Suspense fallback={<div className="workspace-loading">Opening builder…</div>}>
        <Skills mode="builder" />
      </Suspense>
    </ClientOnly>
  ),
});
