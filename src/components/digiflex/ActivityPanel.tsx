import type { ReactNode } from "react";
import { FileDown, ListChecks, Paperclip, Sparkles, Wrench } from "lucide-react";
import { documentDownloadUrl } from "./api";
import type { DocumentItem, ThreadActivity } from "./types";

export const EMPTY_ACTIVITY: ThreadActivity = { plan: [], skills: [], tools: [], input_files: [], output_files: [] };

const TOOL_LABELS: Record<string, string> = { web_search: "Web search", retrieve_documents: "Document search", run_task: "Saved task" };
const TOOL_STATUS = { used: "Used", skipped: "Skipped", waiting: "Waiting for your approval" } as const;
const PLAN_STATUS = { pending: "To do", active: "In progress", done: "Done" } as const;

function Section({ icon, title, count, empty, children }: { icon: ReactNode; title: string; count: number; empty: string; children: ReactNode }) {
  return (
    <section className="activity-section" aria-label={title}>
      <h3>{icon}<span>{title}</span>{count > 0 && <span className="activity-count">{count}</span>}</h3>
      {count === 0 ? <p className="activity-empty">{empty}</p> : <ul>{children}</ul>}
    </section>
  );
}

export function ActivityPanel({ activity, documents }: { activity: ThreadActivity; documents: DocumentItem[] }) {
  const stored = new Set(documents.map((d) => d.filename));
  return (
    <div className="activity-panel">
      <h2>Conversation activity</h2>
      <Section icon={<ListChecks size={15} />} title="Plan" count={activity.plan.length} empty="No plan for this conversation yet.">
        {activity.plan.map((step, i) => (
          <li key={i} className={`activity-item plan-${step.status}`}>
            <span className="activity-item-title">{step.text}</span>
            <span className="activity-item-meta">{PLAN_STATUS[step.status]}</span>
          </li>
        ))}
      </Section>
      <Section icon={<Sparkles size={15} />} title="Skills" count={activity.skills.length} empty="No skills used yet.">
        {activity.skills.map((skill) => (
          <li key={skill.name} className="activity-item"><span className="activity-item-title">{skill.name}</span></li>
        ))}
      </Section>
      <Section icon={<Wrench size={15} />} title="Tools" count={activity.tools.length} empty="No tools used yet.">
        {activity.tools.map((tool) => (
          <li key={tool.id} className={`activity-item tool-${tool.status}`}>
            <span className="activity-item-title">{TOOL_LABELS[tool.name] ?? tool.name}</span>
            {tool.detail && <span className="activity-item-detail">{tool.detail}</span>}
            <span className="activity-item-meta">{TOOL_STATUS[tool.status]}</span>
          </li>
        ))}
      </Section>
      <Section icon={<Paperclip size={15} />} title="Your files" count={activity.input_files.length} empty="No files attached yet.">
        {activity.input_files.map((filename) => (
          <li key={filename} className="activity-item">
            {stored.has(filename)
              ? <a className="activity-item-title" href={documentDownloadUrl(filename)} target="_blank" rel="noreferrer">{filename}</a>
              : <><span className="activity-item-title">{filename}</span><span className="activity-item-meta">No longer in your Space</span></>}
          </li>
        ))}
      </Section>
      <Section icon={<FileDown size={15} />} title="Generated files" count={activity.output_files.length} empty="No files generated yet.">
        {activity.output_files.map((file) => (
          <li key={file.filename} className="activity-item">
            {file.url
              ? <a className="activity-item-title" href={file.url} target="_blank" rel="noreferrer">{file.filename}</a>
              : <span className="activity-item-title">{file.filename}</span>}
          </li>
        ))}
      </Section>
    </div>
  );
}
