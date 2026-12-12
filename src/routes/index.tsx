import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const Workspace = lazy(() => import("../components/digiflex/App"));

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "DigiFlex-AI — Your AI workspace" },
    { name: "description", content: "Explore ideas, analyze files, and create reusable workflows in your private DigiFlex-AI workspace." },
    { property: "og:title", content: "DigiFlex-AI — Your AI workspace" },
    { property: "og:description", content: "Chat, document analysis, reusable tasks, and knowledge graphs." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return (
    <ClientOnly fallback={<div className="workspace-loading">Opening DigiFlex-AI…</div>}>
      <Suspense fallback={<div className="workspace-loading">Opening DigiFlex-AI…</div>}><Workspace /></Suspense>
    </ClientOnly>
  );
}
