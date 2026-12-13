import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import * as Tabs from "@radix-ui/react-tabs";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Search,
  Sparkles,
  FileText,
  Globe,
  ChartNoAxesCombined,
  PenLine,
  BriefcaseBusiness,
  ListChecks,
  Check,
  ChevronRight,
  Code,
  Eye,
  Play,
  LockKeyhole,
  Info,
  MessageSquare,
  FolderOpen,
  Plug,
  Layers,
  CircleHelp,
} from "lucide-react";
import { AssistantMessage } from "../AssistantMessage";
import { skillDesigns, skillMarkdown } from "./skill-designs";
import type { SkillDesign } from "./skill-designs";
const icons = [FileText, Globe, ChartNoAxesCombined, PenLine, BriefcaseBusiness, ListChecks];
const steps = [
  "The basics",
  "Instructions",
  "Capabilities",
  "Inputs & outputs",
  "Test your skill",
  "Review & publish",
];
const blank: SkillDesign = {
  id: "",
  name: "",
  category: "Writing",
  description: "",
  purpose: "",
  instructions: "",
  inputs: "",
  output: "Markdown",
  tools: [],
  examples: [],
};
const connectionNote =
  "Connect your skill backend to save drafts, run tests and publish. Changes here are a design preview and are not saved.";
export default function SkillsWorkspace({
  mode,
  skillId,
  filters = {},
}: {
  mode: "library" | "builder" | "details";
  skillId?: string;
  filters?: { q?: string; category?: string; collection?: string };
}) {
  const navigate = useNavigate();
  const skill = skillDesigns.find((s) => s.id === skillId);
  return (
    <div className="app-shell skills-shell">
      <aside className="skills-sidebar" aria-label="Workspace navigation">
        <Link to="/" className="skills-brand">
          DigiFlex-AI<span>Your everyday assistant</span>
        </Link>
        <Link to="/" className="skill-button skill-primary">
          <Plus size={16} /> New chat
        </Link>
        <nav>
          <Link to="/">
            <MessageSquare size={17} /> Chats
          </Link>
          <Link to="/">
            <FolderOpen size={17} /> Workspace home
          </Link>
          <Link to="/skills" aria-current="page" className="selected">
            <Sparkles size={17} /> Skill Library<span className="skill-nav-count">6</span>
          </Link>
          <Link to="/connect">
            <Plug size={17} /> Connect an assistant
          </Link>
        </nav>
        <div className="skills-sidebar-tip">
          <Sparkles size={19} />
          <strong>A little expertise, on demand.</strong>
          <p>Skills give your assistant a focused way to tackle a task.</p>
        </div>
        <div className="skills-workspace-label">
          <span className="skill-avatar">P</span>
          <div>
            Personal workspace<small>Agent Skills · Design preview</small>
          </div>
        </div>
      </aside>
      <main className="skills-main">
        <header className="skills-topbar">
          <div>
            <Link to="/">Workspace</Link>
            <ChevronRight size={14} />
            <Link to="/skills">Skill Library</Link>
            {mode !== "library" && (
              <>
                <ChevronRight size={14} />
                <span>
                  {mode === "builder" ? "Create a skill" : (skill?.name ?? "Skill not found")}
                </span>
              </>
            )}
          </div>
          <span className="skill-preview-badge">Design preview</span>
        </header>
        <div className="skills-content">
          {mode === "library" ? (
            <>
              <div className="skills-heading">
                <div>
                  <span className="skill-eyebrow">YOUR ASSISTANT, WITH MORE POSSIBILITIES</span>
                  <h1>Skill Library</h1>
                  <p>A little expertise for whatever you’re working on.</p>
                </div>
                <Link to="/skills/new" className="skill-button skill-primary">
                  <Plus size={17} /> Create a skill
                </Link>
              </div>
              <section className="skills-intro">
                <div className="skill-intro-icon">
                  <Sparkles size={23} />
                </div>
                <div>
                  <h2>Just ask. Your assistant finds the right skill.</h2>
                  <p>
                    Designed to work naturally in chat, with specialized instructions for the task
                    at hand.
                  </p>
                  <span>
                    Browse a skill to explore what it can do <ArrowRight size={13} />
                  </span>
                </div>
                <Layers size={70} className="skills-intro-art" aria-hidden="true" />
              </section>
              <div className="skill-collections" role="group" aria-label="Skill collections">
                {["All skills", "Platform skills", "My skills"].map((name, i) => (
                  <button
                    key={name}
                    aria-pressed={(filters.collection ?? "All skills") === name}
                    onClick={() =>
                      void navigate({ to: "/skills", search: { ...filters, collection: name } })
                    }
                  >
                    {name}
                    <span>{i === 2 ? 0 : 6}</span>
                  </button>
                ))}
              </div>
              <div className="skills-filter">
                <label className="skill-search">
                  <Search size={17} />
                  <input
                    aria-label="Search skills"
                    placeholder="Search skills by name or capability…"
                    value={filters.q ?? ""}
                    onChange={(e) =>
                      void navigate({
                        to: "/skills",
                        search: { ...filters, q: e.target.value },
                        replace: true,
                      })
                    }
                  />
                </label>
                <label className="skill-category">
                  Category
                  <select
                    aria-label="Filter by category"
                    value={filters.category ?? "All categories"}
                    onChange={(e) =>
                      void navigate({
                        to: "/skills",
                        search: { ...filters, category: e.target.value },
                      })
                    }
                  >
                    {["All categories", "Documents", "Research", "Data", "Writing", "Business"].map(
                      (c) => (
                        <option key={c}>{c}</option>
                      ),
                    )}
                  </select>
                </label>
              </div>
              <div className="skill-grid">
                {skillDesigns
                  .filter(
                    (s) =>
                      filters.collection !== "My skills" &&
                      (!filters.category ||
                        filters.category === "All categories" ||
                        filters.category === s.category) &&
                      `${s.name} ${s.description}`
                        .toLowerCase()
                        .includes((filters.q ?? "").toLowerCase()),
                  )
                  .map((s) => {
                    const Icon = icons[skillDesigns.indexOf(s)] ?? Sparkles;
                    return (
                      <Link
                        key={s.id}
                        to="/skills/$skillId"
                        params={{ skillId: s.id }}
                        className={`skill-card skill-tone-${s.category.toLowerCase()}`}
                      >
                        <div className="skill-card-top">
                          <span className="skill-card-icon">
                            <Icon size={23} />
                          </span>
                          <span className="skill-category-pill">{s.category}</span>
                        </div>
                        <h2>{s.name}</h2>
                        <p>{s.description}</p>
                        <div className="skill-card-bottom">
                          <span>
                            <Layers size={13} /> Platform example
                          </span>
                          <ArrowRight size={17} />
                        </div>
                      </Link>
                    );
                  })}
              </div>
              {(filters.collection === "My skills" ||
                !skillDesigns.some(
                  (s) =>
                    (!filters.category ||
                      filters.category === "All categories" ||
                      s.category === filters.category) &&
                    `${s.name} ${s.description}`
                      .toLowerCase()
                      .includes((filters.q ?? "").toLowerCase()),
                )) && (
                <div className="skill-empty">
                  <Sparkles size={30} />
                  <h2>
                    {filters.collection === "My skills"
                      ? "Your expertise belongs here."
                      : "No matching skills"}
                  </h2>
                  <p>
                    {filters.collection === "My skills"
                      ? "Start with an idea and turn it into your own reusable skill."
                      : "Try another name or category."}
                  </p>
                  <Link className="skill-button" to="/skills/new">
                    Create a skill <ArrowRight size={15} />
                  </Link>
                </div>
              )}
              <div className="skill-bottom-note">
                <Info size={16} />
                <p>
                  These six skill definitions are design examples, not connected executable skills.
                  Your existing chat remains unchanged.
                </p>
              </div>
            </>
          ) : mode === "builder" ? (
            <Builder />
          ) : skill ? (
            <Details skill={skill} />
          ) : (
            <div className="skill-empty">
              <h1>Skill not found</h1>
              <Link to="/skills" className="skill-button">
                Back to Skill Library
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
function MarkdownEditor({
  value,
  onChange,
  readOnly = false,
}: {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
}) {
  return (
    <Tabs.Root defaultValue="source" className="skill-editor">
      <div className="skill-editor-bar">
        <span>
          <FileText size={15} /> SKILL.md {readOnly && <LockKeyhole size={13} />}
        </span>
        <Tabs.List aria-label="File view">
          <Tabs.Trigger value="source">
            <Code size={14} /> Source
          </Tabs.Trigger>
          <Tabs.Trigger value="preview">
            <Eye size={14} /> Preview
          </Tabs.Trigger>
        </Tabs.List>
      </div>
      <Tabs.Content value="source">
        <textarea
          aria-label="SKILL.md source"
          spellCheck={false}
          readOnly={readOnly}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
        />
        <div className="skill-editor-footer">
          Markdown · YAML frontmatter
          <span>{readOnly ? "Platform definition · read only" : "Unsaved preview"}</span>
        </div>
      </Tabs.Content>
      <Tabs.Content value="preview">
        <div className="skill-markdown">
          <AssistantMessage text={value} documents={[]} />
        </div>
      </Tabs.Content>
    </Tabs.Root>
  );
}
function Playground() {
  const [prompt, setPrompt] = useState("");
  return (
    <div className="skill-playground">
      <div className="skill-panel">
        <span className="skill-eyebrow">TEST INPUT</span>
        <h2>Try a real-world request</h2>
        <p>Test before publishing, then refine your instructions.</p>
        <label>
          Sample prompt
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="What would you ask this skill to do?"
          />
        </label>
        <button
          className="skill-button skill-primary"
          disabled
          title="Requires the skill execution API"
        >
          <Play size={15} /> Run test
        </button>
        <p className="skill-inline-note">
          Testing awaits your backend connection. No request has been executed.
        </p>
      </div>
      <div className="skill-test-output">
        <div>
          <span className="skill-card-icon">
            <Play size={23} />
          </span>
          <h3>Your results will appear here</h3>
          <p>Review the response, execution status and errors after a connected test run.</p>
          <span className="skill-category-pill">Not connected</span>
        </div>
      </div>
    </div>
  );
}
function Details({ skill }: { skill: SkillDesign }) {
  return (
    <>
      <Link to="/skills" className="skill-back">
        <ArrowLeft size={15} /> Back to library
      </Link>
      <div className="skills-heading skill-detail-heading">
        <div>
          <span className="skill-category-pill">{skill.category} · Platform example</span>
          <h1>{skill.name}</h1>
          <p>{skill.description}</p>
        </div>
        <button
          disabled
          className="skill-button skill-primary"
          title="Requires the skill invocation API"
        >
          <Sparkles size={16} /> Use in chat
        </button>
      </div>
      <div className="skill-detail-meta">
        <span>
          <Layers size={14} /> Platform-owned
        </span>
        <span>
          <FileText size={14} /> SKILL.md definition
        </span>
        <span>
          <LockKeyhole size={14} /> Read only
        </span>
      </div>
      <Tabs.Root defaultValue="overview" className="skill-detail-tabs">
        <Tabs.List aria-label="Skill details">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="definition">SKILL.md</Tabs.Trigger>
          <Tabs.Trigger value="test">Playground</Tabs.Trigger>
          <Tabs.Trigger value="versions">Version history</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">
          <div className="skill-detail-grid">
            <div className="skill-panel">
              <h2>What this skill does</h2>
              <p>{skill.purpose}</p>
              <h3>Try asking</h3>
              {skill.examples.map((e) => (
                <blockquote key={e}>“{e}”</blockquote>
              ))}
              <h3>How it works</h3>
              <ol className="skill-workflow">
                <li>Understand your request</li>
                <li>Check inputs and authorized resources</li>
                <li>Follow the skill’s instructions</li>
                <li>Return a focused, useful response</li>
              </ol>
            </div>
            <div>
              <section className="skill-panel">
                <h3>Required inputs</h3>
                <p>{skill.inputs}</p>
                <h3>Expected output</h3>
                <p>{skill.output}</p>
                <h3>Capabilities</h3>
                <div className="skill-tags">
                  {skill.tools.length ? (
                    skill.tools.map((t) => <span key={t}>{t}</span>)
                  ) : (
                    <span>No external tools</span>
                  )}
                </div>
              </section>
              <div className="skill-bottom-note">
                <Info size={17} />
                <p>
                  Platform definitions are inspectable, not editable. Only authorized administrators
                  can change them.
                </p>
              </div>
            </div>
          </div>
        </Tabs.Content>
        <Tabs.Content value="definition">
          <MarkdownEditor value={skillMarkdown(skill)} readOnly />
        </Tabs.Content>
        <Tabs.Content value="test">
          <Playground />
        </Tabs.Content>
        <Tabs.Content value="versions">
          <div className="skill-empty">
            <Layers size={30} />
            <h2>No connected version history</h2>
            <p>
              Published versions and rollback will be supplied by your skill backend. This example
              is not a published version.
            </p>
          </div>
        </Tabs.Content>
      </Tabs.Root>
      <div className="skill-bottom-note">
        <Info size={16} />
        <p>{connectionNote}</p>
      </div>
    </>
  );
}
function Builder() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<SkillDesign>({ ...blank });
  const [source, setSource] = useState<string | null>(null);
  const [visibility, setVisibility] = useState("Only me");
  const update = (key: keyof SkillDesign, value: string | string[]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSource(null);
  };
  const field = (
    label: string,
    key: "name" | "description" | "purpose" | "instructions" | "inputs" | "output",
    hint: string,
    multiline = false,
  ) => (
    <label>
      {label}
      {multiline ? (
        <textarea
          placeholder={hint}
          value={draft[key]}
          onChange={(e) => update(key, e.target.value)}
        />
      ) : (
        <input
          placeholder={hint}
          value={draft[key]}
          onChange={(e) => {
            update(key, e.target.value);
            if (key === "name")
              setDraft((d) => ({
                ...d,
                id: e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, ""),
              }));
          }}
        />
      )}
    </label>
  );
  return (
    <>
      <Link to="/skills" className="skill-back">
        <ArrowLeft size={15} /> Back to library · changes are not saved
      </Link>
      <div className="skills-heading">
        <div>
          <span className="skill-eyebrow">MAKE IT YOUR OWN</span>
          <h1>Create a skill</h1>
          <p>Turn what you know into something your assistant can do.</p>
        </div>
        <span className="skill-category-pill">Unsaved preview</span>
      </div>
      <div className="skill-builder-layout">
        <nav className="skill-steps" aria-label="Skill builder steps">
          {steps.map((name, i) => (
            <button
              key={name}
              onClick={() => setStep(i)}
              aria-current={step === i ? "step" : undefined}
            >
              <span>{i < step ? <Check size={15} /> : i + 1}</span>
              <div>
                {name}
                <small>
                  {
                    [
                      "Give your skill an identity",
                      "Teach it how to help",
                      "Choose what it can access",
                      "Define a useful result",
                      "Try it before sharing",
                      "Set availability",
                    ][i]
                  }
                </small>
              </div>
            </button>
          ))}
          <div className="skill-builder-help">
            <CircleHelp size={18} />
            <p>Start simple. A clear goal and a few good examples go a long way.</p>
          </div>
        </nav>
        <section className="skill-builder-body">
          <div className="skill-panel">
            <span className="skill-eyebrow">STEP {step + 1} OF 6</span>
            <h2>{steps[step]}</h2>
            <p>
              {
                [
                  "Every great skill starts with a clear purpose.",
                  "Tell your assistant what to do, and how to do it well.",
                  "Give your skill only the capabilities it needs.",
                  "Make it clear what goes in and what comes out.",
                  "See how your skill handles an everyday request.",
                  "Review your definition and choose who can use it.",
                ][step]
              }
            </p>
            <div className="skill-form">
              {step === 0 && (
                <>
                  {field("Skill name", "name", "e.g. Customer feedback analyst")}
                  <small className="skill-inline-note">
                    Skill ID: {draft.id || "generated-from-your-name"}
                  </small>
                  {field(
                    "Description",
                    "description",
                    "A short explanation of what this skill helps people do.",
                    true,
                  )}
                  <label>
                    Category
                    <select
                      value={draft.category}
                      onChange={(e) => update("category", e.target.value)}
                    >
                      {["Writing", "Documents", "Research", "Data", "Business", "Other"].map(
                        (c) => (
                          <option key={c}>{c}</option>
                        ),
                      )}
                    </select>
                  </label>
                  {field(
                    "Intended use case",
                    "purpose",
                    "When would someone use this skill?",
                    true,
                  )}
                </>
              )}
              {step === 1 && (
                <>
                  {field(
                    "What should this skill do?",
                    "instructions",
                    "Describe the goal, behavior, workflow and constraints…",
                    true,
                  )}
                  <label>
                    Example prompts <span className="skill-inline-note">One per line</span>
                    <textarea
                      placeholder="Summarize the recurring themes in this customer feedback."
                      value={draft.examples.join("\n")}
                      onChange={(e) => update("examples", e.target.value.split("\n"))}
                    />
                  </label>
                  <div className="skill-bottom-note">
                    <Info size={16} />
                    <p>
                      Your configuration generates one SKILL.md definition. Advanced edits below
                      change that definition directly.
                    </p>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <p className="skill-inline-note">
                    Capability options are design proposals; your backend must supply the authorized
                    list.
                  </p>
                  {["Document retrieval", "Web search", "File analysis"].map((t) => (
                    <label className="skill-capability" key={t}>
                      <input
                        type="checkbox"
                        checked={draft.tools.includes(t)}
                        onChange={(e) =>
                          update(
                            "tools",
                            e.target.checked
                              ? [...draft.tools, t]
                              : draft.tools.filter((x) => x !== t),
                          )
                        }
                      />
                      <div>
                        <strong>{t}</strong>
                        <small>
                          {t === "Web search"
                            ? "Find current information and sources."
                            : t === "File analysis"
                              ? "Work with CSV and Excel data."
                              : "Read relevant information from workspace files."}
                        </small>
                      </div>
                    </label>
                  ))}
                  <h3>
                    Knowledge sources <span className="skill-inline-note">Optional</span>
                  </h3>
                  <div className="skill-knowledge">
                    <FolderOpen size={24} />
                    <p>Add reference files from your Space.</p>
                    <button disabled className="skill-button">
                      Choose reference files
                    </button>
                    <small>Skill resource linking requires your backend.</small>
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  {field(
                    "Required inputs",
                    "inputs",
                    "e.g. A feedback file and the product name",
                    true,
                  )}
                  {field(
                    "Expected output",
                    "output",
                    "Describe the format, sections and structure.",
                    true,
                  )}
                  <p className="skill-inline-note">
                    Specify optional inputs, missing-information behavior and structured output
                    requirements in the SKILL.md editor below.
                  </p>
                </>
              )}
              {step === 4 && <Playground />}
              {step === 5 && (
                <>
                  <div className="skill-review">
                    <h3>{draft.name || "Untitled skill"}</h3>
                    <p>{draft.description || "Add a description in The basics."}</p>
                    <span className="skill-category-pill">{draft.category}</span>
                  </div>
                  <label>
                    Visibility
                    <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                      <option>Only me</option>
                      <option>My workspace</option>
                    </select>
                  </label>
                  <div className="skill-bottom-note">
                    <LockKeyhole size={18} />
                    <p>
                      Publishing must validate the definition, resources and permissions and create
                      an immutable version. It is unavailable until connected.
                    </p>
                  </div>
                  <div className="skill-actions">
                    <button className="skill-button" disabled>
                      Save draft
                    </button>
                    <button className="skill-button skill-primary" disabled>
                      Publish skill
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
          {step !== 4 && (
            <details className="skill-advanced">
              <summary>
                <Code size={16} />{" "}
                {step === 5 ? "Review your SKILL.md definition" : "Advanced: edit SKILL.md"}
                <ChevronRight size={15} />
              </summary>
              <MarkdownEditor value={source ?? skillMarkdown(draft)} onChange={setSource} />
              <p className="skill-inline-note">
                Direct edits are retained between steps. Changing builder fields regenerates the
                definition. No file has been saved.
              </p>
            </details>
          )}
          <footer className="skill-builder-footer">
            <button
              className="skill-button"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
            >
              <ArrowLeft size={15} /> Back
            </button>
            <span>{step + 1} / 6</span>
            {step < 5 ? (
              <button className="skill-button skill-primary" onClick={() => setStep((s) => s + 1)}>
                Continue <ArrowRight size={15} />
              </button>
            ) : (
              <Link to="/skills" className="skill-button">
                Return to library
              </Link>
            )}
          </footer>
          <div className="skill-bottom-note">
            <Info size={16} />
            <p>{connectionNote}</p>
          </div>
        </section>
      </div>
    </>
  );
}
