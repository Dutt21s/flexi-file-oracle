import { useState } from "react";
import {
  FilePlus,
  FolderOpen,
  LayoutGrid,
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
  const [appBarOpen, setAppBarOpen] = useState(false);

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-header">
        <div className="app-bar-wrap">
          <button
            className="icon-button"
            onClick={() => setAppBarOpen((o) => !o)}
            aria-label="Open features menu"
            title="Menu"
          >
            <LayoutGrid size={18} />
          </button>
          {appBarOpen && (
            <div className="app-bar-menu">
              <button
                onClick={() => {
                  setAppBarOpen(false);
                  onOpenTaskLibrary();
                }}
              >
                <ListChecks size={15} /> Task Library
              </button>
              <button
                onClick={() => {
                  setAppBarOpen(false);
                  onOpenSpace();
                }}
              >
                <FolderOpen size={15} /> Space
              </button>
            </div>
          )}
        </div>

        <h1>DigiFlex-AI Assistant</h1>

        <button className="icon-button sidebar-close" onClick={onCloseMobile} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <button className="btn btn-primary btn-block" onClick={onNewChat}>
        <Plus size={16} /> Start Chat
      </button>

      {canSaveTask && (
        <button className="btn btn-block" onClick={() => onSaveAsTask()}>
          <Save size={15} /> Save as Task
        </button>
      )}

      <div className="sidebar-section sidebar-conversations">
        <div className="sidebar-section-head">
          <span>My Conversations</span>
        </div>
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