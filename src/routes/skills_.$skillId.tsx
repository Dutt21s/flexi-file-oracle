import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
const Skills = lazy(() => import("../components/digiflex/skills/SkillsWorkspace"));
export const Route = createFileRoute("/skills_/$skillId")({
  head: () => ({
    meta: [
      { title: "Skill details — DigiFlex-AI" },
      {
        name: "description",
        content: "Inspect skill instructions, examples, versions and the testing playground.",
      },
      { property: "og:title", content: "Skill details — DigiFlex-AI" },
      { property: "og:description", content: "Understand how a skill works before using it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});
function Page() {
  const { skillId } = Route.useParams();
  return (
    <ClientOnly>
      <Suspense fallback={<div className="workspace-loading">Opening skill…</div>}>
        <Skills mode="details" skillId={skillId} />
      </Suspense>
    </ClientOnly>
  );
}
