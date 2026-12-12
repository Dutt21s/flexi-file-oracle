import { useState } from "react";
import {
  FilePlus,
  FolderOpen,
  ListChecks,
  MoreVertical,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { ThreadSummary } from "./types";

export function Sidebar({
  open,
  onCloseMobile,
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  onDeleteThread,
  onSaveAsTask,
  onOpenTaskLibrary,
  onOpenSpace,
  canSaveTask,
}: {
  open: boolean;
  onCloseMobile: () => void;
  threads: ThreadSummary[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewChat: () => void;
  onDeleteThread: (id: string) => void;
  onSaveAsTask: (threadId?: string) => void;
  onOpenTaskLibrary: () => void;
  onOpenSpace: () => void;
  canSaveTask: boolean;
}) {
  const [menuFor, setMenuFor] = useState<string | null>(null);

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-header">
        <h1>DigiFlex-AI<span className="chat-brand-caption">Your everyday assistant</span></h1>

        <button className="icon-button sidebar-close" onClick={onCloseMobile} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <button className="btn btn-primary btn-block" onClick={onNewChat}>
        <Plus size={16} /> New chat
      </button>

      <nav className="chat-sidebar-nav" aria-label="Workspace">
        <button className="btn btn-ghost btn-left" onClick={onOpenSpace}><FolderOpen size={16} /> Space</button>
        <button className="btn btn-ghost btn-left" onClick={onOpenTaskLibrary}><ListChecks size={16} /> Task Library</button>
      </nav>

      {canSaveTask && (
        <button className="btn btn-block" onClick={() => onSaveAsTask()}>
          <Save size={15} /> Save as Task
        </button>
      )}

      <div className="sidebar-section sidebar-conversations">
        <div className="sidebar-section-head">
          <span>Recent chats</span>
        </div>
        {threads.length === 0 && <p className="chat-history-empty">Your conversations will appear here.</p>}
        {threads.map((t) => (
          <div key={t.thread_id} className="thread-row">
            <button
              className={`thread-item ${t.thread_id === activeThreadId ? "active" : ""}`}
              onClick={() => onSelectThread(t.thread_id)}
            >
              {t.thread_id === activeThreadId && <span className="thread-dot" />}
              <span className="thread-title">{t.title}</span>
            </button>
            <div className="thread-menu-wrap">
              <button
                className="icon-button"
                aria-label={`Options for ${t.title}`}
                onClick={() => setMenuFor(menuFor === t.thread_id ? null : t.thread_id)}
              >
                <MoreVertical size={14} />
              </button>
              {menuFor === t.thread_id && (
                <div className="thread-menu">
                  <button
                    onClick={() => {
                      onSaveAsTask(t.thread_id);
                      setMenuFor(null);
                    }}
                  >
                    <FilePlus size={13} /> Save as Task
                  </button>
                  <button
                    onClick={() => {
                      onDeleteThread(t.thread_id);
                      setMenuFor(null);
                    }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}