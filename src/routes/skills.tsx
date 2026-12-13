import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
const Skills = lazy(() => import("../components/digiflex/skills/SkillsWorkspace"));
export const Route = createFileRoute("/skills")({
  validateSearch: (
    s: Record<string, unknown>,
  ): { q?: string; category?: string; collection?: string } => ({
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
    ...(typeof s["category"] === "string" ? { category: s["category"] } : {}),
    ...(typeof s["collection"] === "string" ? { collection: s["collection"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Skill Library — DigiFlex-AI" },
      {
        name: "description",
        content: "Discover specialized skills and design your own AI workflows.",
      },
      { property: "og:title", content: "Skill Library — DigiFlex-AI" },
      {
        property: "og:description",
        content: "Explore skills for documents, research, data and writing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});
function Page() {
  const search = Route.useSearch();
  return (
    <ClientOnly>
      <Suspense fallback={<div className="workspace-loading">Opening skills…</div>}>
        <Skills mode="library" filters={search} />
      </Suspense>
    </ClientOnly>
  );
}
