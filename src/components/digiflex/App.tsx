import { useEffect, useRef, useState } from "react";
import * as api from "./api";
import { Sidebar } from "./Sidebar";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import { ChatSearchDialog } from "./ChatSearchDialog";
import { LandingPage } from "./LandingPage";
import { AssistantMessage } from "./AssistantMessage";
import { ApprovalCard } from "./ApprovalCard";
import { ActivityPanel, EMPTY_ACTIVITY } from "./ActivityPanel";
import { UploadPopover } from "./UploadPopover";
import { SaveTaskDialog, TaskLibraryDialog } from "./TaskDialogs";
import { SpaceDialog } from "./SpaceDialog";
import { KgViewerModal } from "./KgViewerModal";
import type { DocumentItem, Message, PendingApproval, SavedTask, ThreadActivity, ThreadSummary } from "./types";
import { ArrowUp, Menu, PanelRight, Sparkles } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

interface KgBuildingState {
  [filename: string]: { done: number; total: number } | undefined;
}

// Kept at module scope so browser-assistant tool registrations stay stable between renders.
const NO_ARGUMENTS = { type: "object", properties: {}, additionalProperties: false } as const;
const OPEN_CHAT_ARGUMENTS = {
  type: "object",
  properties: { chat_id: { type: "string", description: "Conversation ID from list_recent_chats." } },
  required: ["chat_id"],
  additionalProperties: false,
} as const;

export default function App() {
  const [threads, setThreads] = useState<ThreadSummary[]>([]);
  const [threadsLoaded, setThreadsLoaded] = useState(false);
  const [activeThreadId, setActiveThreadIdState] = useState<string | null>(null);
  // The ref tracks the open conversation synchronously so a slow activity reply for another chat is dropped.
  const openThreadRef = useRef<string | null>(null);
  const [activity, setActivity] = useState<ThreadActivity>(EMPTY_ACTIVITY);
  const [liveSkills, setLiveSkills] = useState<string[]>([]);
  const [activityOpen, setActivityOpen] = useState(false);
  const [narrowActivity, setNarrowActivity] = useState(false);
  function setActiveThreadId(id: string | null) {
    if (openThreadRef.current !== id) { setActivity(EMPTY_ACTIVITY); setLiveSkills([]); }
    openThreadRef.current = id;
    setActiveThreadIdState(id);
  }
  function refreshActivity(id: string) {
    api.getThreadActivity(id).then((next) => { if (openThreadRef.current === id) setActivity(next); }).catch(() => {});
  }
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1100px)");
    const update = () => { setNarrowActivity(media.matches); setActivityOpen(false); };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const [messages, setMessages] = useState<Message[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [pendingApproval, setPendingApproval] = useState<PendingApproval | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [tasks, setTasks] = useState<SavedTask[]>([]);
  const [kgConfigured, setKgConfigured] = useState(false);
  const [kgBuilt, setKgBuilt] = useState<Set<string>>(new Set());
  const [kgBuilding, setKgBuilding] = useState<KgBuildingState>({});
  const [kgErrors, setKgErrors] = useState<Record<string, string>>({});
  const [kgViewerFile, setKgViewerFile] = useState<string | null>(null);

  const [taskLibraryOpen, setTaskLibraryOpen] = useState(false);
  const [taskDraft, setTaskDraft] = useState<any | null>(null);
  const [spaceOpen, setSpaceOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault(); setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  // Sidebar is an off-canvas drawer on narrow screens (phones) and a
  // permanent left column on wide ones — CSS decides which via a media
  // query, this state only matters below that breakpoint.
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 720px)");
    const update = () => { setMobileSidebar(media.matches); setSidebarOpen(false); };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const closeSidebarOnMobile = () => setSidebarOpen(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [workspaceError, setWorkspaceError] = useState("");

  // ---- initial load ----
  useEffect(() => {
    api.getThreads().then((loaded) => { setThreads(loaded); setThreadsLoaded(true); }).catch(() => {});
    api.getDocuments().then(setDocuments).catch(() => {});
    api.getTasks().then(setTasks).catch(() => {});
    api.getKgConfig().then((c) => setKgConfigured(c.configured)).catch(() => {});
    api.getKgFilenames().then((r) => setKgBuilt(new Set(r.filenames))).catch(() => {});
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streamingText, status, pendingApproval]);

  const refreshThreads = () => api.getThreads().then(setThreads).catch(() => {});
  const refreshDocuments = () => api.getDocuments().then(setDocuments).catch(() => {});
  const refreshTasks = () => api.getTasks().then(setTasks).catch(() => {});

  function ensureThreadId(): string {
    if (activeThreadId) return activeThreadId;
    const id = crypto.randomUUID();
    setActiveThreadId(id);
    return id;
  }

  async function runStream(gen: AsyncGenerator<any>, threadId: string) {
    setBusy(true);
    setStreamingText("");
    setStatus("Thinking...");
    setSelectedSkill(null);
    try {
      for await (const evt of gen) {
        if (evt.type === "token") {
          setStreamingText((t) => t + evt.text);
          setStatus(null);
        } else if (evt.type === "status") {
          setStatus(evt.text);
        } else if (evt.type === "skill_selected" && typeof evt.skill_name === "string") {
          setSelectedSkill(evt.skill_name);
          if (openThreadRef.current === threadId) setLiveSkills((names) => names.includes(evt.skill_name) ? names : [...names, evt.skill_name]);
        } else if (evt.type === "interrupt") {
          setPendingApproval({ tool_name: evt.tool_name, tool_args: evt.tool_args });
          refreshThreads();
          refreshActivity(threadId);
          setStatus(null);
        } else if (evt.type === "done") {
          setMessages((m) => [...m, { role: "assistant", content: evt.full_text }]);
          setStreamingText("");
          setStatus(null);
          if (evt.title) refreshThreads();
        } else if (evt.type === "error") {
          setMessages((m) => [...m, { role: "assistant", content: `⚠️ Something went wrong: ${evt.message}` }]);
          setStreamingText("");
          setStatus(null);
          refreshThreads();
        }
      }
    } catch (error) {
      setMessages((m) => [...m, { role: "assistant", content: error instanceof Error ? error.message : "The request failed. Please try again." }]);
      setStatus(null);
      setStreamingText("");
    } finally {
      setBusy(false);
      setSelectedSkill(null);
      refreshActivity(threadId);
    }
  }

  async function sendMessage(text: string) {
    if (!text.trim() || busy) return;
    const threadId = ensureThreadId();
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    await runStream(api.streamChat(threadId, text), threadId);
  }

  async function decideApproval(action: "approve" | "edit" | "skip", args?: Record<string, any>) {
    if (!activeThreadId) return;
    setPendingApproval(null);
    await runStream(api.streamApprove(activeThreadId, action, args), activeThreadId);
  }

  async function switchThread(id: string) {
    closeSidebarOnMobile();
    if (id === activeThreadId) return;
    if (activeThreadId && messages.length > 0) {
      api.finalizeTitle(activeThreadId).then(refreshThreads);
    }
    setActiveThreadId(id);
    setSelectedSkill(null);
    setPendingApproval(null);
    setStreamingText("");
    setStatus(null);
    const [msgs, approval] = await Promise.all([api.getThreadMessages(id), api.getThreadApproval(id)]);
    if (openThreadRef.current !== id) return;
    setMessages(msgs);
    setPendingApproval(approval);
    refreshActivity(id);
  }

  function newChat() {
    closeSidebarOnMobile();
    if (activeThreadId && messages.length > 0) {
      api.finalizeTitle(activeThreadId).then(refreshThreads);
    }
    setActiveThreadId(null);
    setSelectedSkill(null);
    setMessages([]);
    setPendingApproval(null);
    setStreamingText("");
    setStatus(null);
  }

  async function deleteThreadHandler(id: string) {
    await api.deleteThread(id);
    setThreads((t) => t.filter((x) => x.thread_id !== id));
    if (id === activeThreadId) newChat();
  }

  // ---- Space / documents ----
  async function uploadFiles(files: FileList, noteInChat: boolean) {
    setWorkspaceError("");
    try {
    for (const file of Array.from(files)) {
      await api.uploadDocument(file);
      if (noteInChat) {
        const threadId = ensureThreadId();
        const note = await api.noteFileInConversation(threadId, file.name);
        setMessages((m) => [...m, note]);
        refreshActivity(threadId);
      }
    }
    await refreshDocuments();
    } catch(error) { setWorkspaceError(error instanceof Error ? error.message : "The file could not be uploaded."); }
  }

  async function attachSpaceFile(filename: string) {
    const threadId = ensureThreadId();
    const note = await api.noteFileInConversation(threadId, filename);
    setMessages((m) => [...m, note]);
    refreshActivity(threadId);
  }

  async function deleteDocument(filename: string) {
    await api.deleteDocument(filename);
    refreshDocuments();
  }

  // ---- Knowledge graph ----
  async function buildKg(filename: string) {
    setKgErrors((e) => ({ ...e, [filename]: "" }));
    setKgBuilding((b) => ({ ...b, [filename]: { done: 0, total: 1 } }));
    for await (const evt of api.streamKgBuild(filename)) {
      if (evt.type === "progress") {
        setKgBuilding((b) => ({ ...b, [filename]: { done: evt.done, total: evt.total } }));
      } else if (evt.type === "done") {
        setKgBuilding((b) => { const next = { ...b }; delete next[filename]; return next; });
        if (evt.stats["has_graph"]) {
          setKgBuilt((s) => new Set(s).add(filename));
          setKgViewerFile(filename);
        } else {
          setKgErrors((e) => ({ ...e, [filename]: "No entities extracted from this file." }));
        }
      } else if (evt.type === "error") {
        setKgBuilding((b) => { const next = { ...b }; delete next[filename]; return next; });
        setKgErrors((e) => ({ ...e, [filename]: evt.message }));
      }
    }
  }

  async function deleteKgHandler(filename: string) {
    await api.deleteKg(filename);
    setKgBuilt((s) => {
      const next = new Set(s);
      next.delete(filename);
      return next;
    });
  }

  // ---- Tasks ----
  async function startSaveTaskFlow(threadId?: string) {
    const msgs = threadId && threadId !== activeThreadId ? await api.getThreadMessages(threadId) : messages;
    const lastAssistant = [...msgs].reverse().find((m) => m.role === "assistant");
    if (!lastAssistant) return;
    const transcript = msgs.map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`).join("\n\n");
    const draft = await api.draftTask(transcript, lastAssistant.content);
    setTaskDraft({
      name: "",
      summary: draft.summary,
      instructions: draft.instructions,
      schema: draft.schema_def,
    });
  }

  function editTask(task: SavedTask) {
    setTaskLibraryOpen(false);
    setTaskDraft({
      originalName: task.name,
      name: task.name,
      summary: task.summary,
      instructions: task.instructions,
      schema: task.schema,
    });
  }

  // ---- Tools for assistants built into the browser: the same actions as the sidebar ----
  useWebMCP({
    name: "list_recent_chats",
    description: "List the recent conversations shown in the DigiFlex-AI sidebar, with the ID needed to open each one.",
    inputSchema: NO_ARGUMENTS,
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () => runWebMCPTool("list_recent_chats", () => {
      if (!threadsLoaded) return "Conversations are still loading; try again in a moment.";
      return threads.length === 0 ? "No conversations yet." : threads.map((t) => `${t.thread_id}: ${t.title}`).join("\n");
    }),
  });
  useWebMCP({
    name: "open_chat",
    description: "Open one of the recent conversations on screen. Use an ID from list_recent_chats.",
    inputSchema: OPEN_CHAT_ARGUMENTS,
    annotations: { untrustedContentHint: true },
    execute: ({ chat_id }: { chat_id: string }) => runWebMCPTool("open_chat", async () => {
      if (typeof chat_id !== "string") throw new Error("chat_id must be a conversation ID from list_recent_chats.");
      const target = threads.find((t) => t.thread_id === chat_id);
      if (!target) throw new Error("That conversation is not in the recent chats list.");
      if (busy) throw new Error("A reply is still being written; try again when it finishes.");
      await switchThread(chat_id);
      return `Opened "${target.title}".`;
    }),
  });
  useWebMCP({
    name: "start_new_chat",
    description: "Leave the current conversation and show the DigiFlex-AI start screen, ready for a new chat.",
    inputSchema: NO_ARGUMENTS,
    execute: () => runWebMCPTool("start_new_chat", () => {
      if (busy) throw new Error("A reply is still being written; try again when it finishes.");
      newChat();
      return "Ready for a new chat.";
    }),
  });
  useWebMCP({
    name: "read_current_chat",
    description: "Read the latest messages of the conversation currently open on screen.",
    inputSchema: NO_ARGUMENTS,
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () => runWebMCPTool("read_current_chat", () => messages.length === 0
      ? "No conversation is open."
      : messages.slice(-20).map((m) => `${m.role}: ${m.content.slice(0, 600)}`).join("\n\n")),
  });

  const hasChat = messages.length > 0 || Boolean(streamingText) || Boolean(pendingApproval);
  const shownActivity: ThreadActivity = {
    ...activity,
    skills: [...activity.skills, ...liveSkills.filter((name) => !activity.skills.some((s) => s.name === name)).map((name) => ({ name }))],
  };
  const canSaveTask = messages.some((m) => m.role === "assistant") && !pendingApproval;

  // Show landing page when no active chat
  const errorNotice = workspaceError ? <div className="workspace-error" role="alert">{workspaceError}<button onClick={() => setWorkspaceError("")} aria-label="Dismiss error">×</button></div> : null;
  const isLanding = messages.length === 0 && !streamingText && !pendingApproval && !activeThreadId;
  const searchDialog = searchOpen ? <ChatSearchDialog onClose={() => setSearchOpen(false)} onSelect={(id) => {
    setSearchOpen(false);
    void switchThread(id).catch(() => setWorkspaceError("This conversation could not open. Please try again."));
  }} /> : null;

  if (isLanding) {
    return (
      <>
        {errorNotice}
        {searchDialog}
        <LandingPage
          threads={threads}
          documents={documents}
          tasks={tasks}
          onNewChat={(initialMessage?: string) => {
            if (initialMessage) {
              sendMessage(initialMessage);
            }
            else { setActiveThreadId(crypto.randomUUID()); }
            // Open the chat shell.
          }}
          onSelectThread={switchThread}
          onOpenSpace={() => setSpaceOpen(true)}
          onOpenTaskLibrary={() => setTaskLibraryOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onUploadFiles={(files) => uploadFiles(files, true)}
        />

        {taskLibraryOpen && (
          <TaskLibraryDialog
            tasks={tasks}
            onClose={() => setTaskLibraryOpen(false)}
            onEdit={editTask}
            onChanged={refreshTasks}
          />
        )}

        {taskDraft && (
          <SaveTaskDialog
            draft={taskDraft}
            onClose={() => setTaskDraft(null)}
            onSaved={() => {
              setTaskDraft(null);
              refreshTasks();
            }}
          />
        )}

        {spaceOpen && (
          <SpaceDialog
            onClose={() => setSpaceOpen(false)}
            documents={documents}
            onUploadFiles={(files) => uploadFiles(files, false)}
            onDeleteDocument={deleteDocument}
            onClearDocuments={() => api.clearDocuments().then(refreshDocuments)}
            kgStatus={{ configured: kgConfigured, built: kgBuilt, building: kgBuilding, errors: kgErrors }}
            onBuildKg={buildKg}
            onViewKg={(f) => {
              setSpaceOpen(false);
              setKgViewerFile(f);
            }}
            onDeleteKg={deleteKgHandler}
          />
        )}

        {kgViewerFile && <KgViewerModal filename={kgViewerFile} onClose={() => setKgViewerFile(null)} />}
      </>
    );
  }

  return (
    <div className="app-shell">
      {searchDialog}
      <a className="chat-skip-link" href="#chat-message-input">Skip to message composer</a>
      <Dialog.Root open={mobileSidebar && sidebarOpen} onOpenChange={setSidebarOpen}>
      {errorNotice}
      {mobileSidebar ? (
        <>
          <Dialog.Overlay className="chat-drawer-overlay" />
          <Dialog.Content className="chat-drawer" aria-describedby={undefined}>
            <Dialog.Title className="sr-only">Chat navigation</Dialog.Title>
            <Sidebar
              open={sidebarOpen} onCloseMobile={closeSidebarOnMobile}
              threads={threads} activeThreadId={activeThreadId}
              onSelectThread={switchThread} onNewChat={newChat}
              onDeleteThread={deleteThreadHandler}
              onSaveAsTask={(id) => { closeSidebarOnMobile(); startSaveTaskFlow(id); }}
              onOpenTaskLibrary={() => { closeSidebarOnMobile(); setTaskLibraryOpen(true); }}
              onOpenSpace={() => { closeSidebarOnMobile(); setSpaceOpen(true); }}
              onOpenSearch={() => setSearchOpen(true)}
              canSaveTask={canSaveTask}
            />
          </Dialog.Content>
        </>
      ) : <Sidebar
        open={sidebarOpen}
        onCloseMobile={closeSidebarOnMobile}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={switchThread}
        onNewChat={newChat}
        onDeleteThread={deleteThreadHandler}
        onSaveAsTask={(id) => {
          closeSidebarOnMobile();
          startSaveTaskFlow(id);
        }}
        onOpenTaskLibrary={() => {
          closeSidebarOnMobile();
          setTaskLibraryOpen(true);
        }}
        onOpenSpace={() => {
          closeSidebarOnMobile();
          setSpaceOpen(true);
        }}
        canSaveTask={canSaveTask}
        onOpenSearch={() => setSearchOpen(true)}
      />}

      <main className="chat-main">
        <header className="chat-topbar">
          <Dialog.Trigger asChild><button className="icon-button chat-menu-toggle" aria-label="Open menu">
            <Menu size={20} />
          </button></Dialog.Trigger>
          <span className="mobile-topbar-title">
            {activeThreadId
              ? threads.find((t) => t.thread_id === activeThreadId)?.title || "New chat"
              : "New chat"}
          </span>
          {hasChat && narrowActivity && (
            <button className="chat-activity-toggle" aria-label="Show conversation activity" onClick={() => setActivityOpen(true)}>
              <PanelRight size={16} /><span>Activity</span>
            </button>
          )}
          <span className="chat-topbar-detail">DigiFlex-AI</span>
        </header>
        {selectedSkill && <div className="chat-skill-indicator" role="status"><Sparkles size={15} /> Using {selectedSkill}</div>}

        <div className="chat-scroll" ref={scrollRef}>
          {messages.length === 0 && !streamingText && !pendingApproval ? (
            <div className="chat-welcome">
              <span className="chat-eyebrow">A little clarity starts here</span>
              <h1>What can I help you with?</h1>
              <p>Ask a question, untangle an idea, or work through something together.</p>
              <div className="chat-suggestions" role="group" aria-label="Suggested prompts">
                {[
                  ["Write something", "Help me write a clear, friendly email about "],
                  ["Understand a topic", "Explain in simple terms how "],
                  ["Find a fresh idea", "Help me brainstorm ideas for "],
                ].map(([label, prompt]) => (
                  <button key={label} onClick={() => {
                    setInput(prompt ?? "");
                    document.getElementById("chat-message-input")?.focus();
                  }}>{label}</button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="chat-message user">
                    {m.content}
                  </div>
                ) : (
                  <div key={i} className="chat-message assistant">
                    <AssistantMessage text={m.content} documents={documents} />
                  </div>
                ),
              )}

              {streamingText && (
                <div className="chat-message assistant">
                  <AssistantMessage text={streamingText} documents={documents} />
                </div>
              )}

              {status && !pendingApproval && <div className="status-line" role="status">{status}</div>}

              {pendingApproval && <ApprovalCard approval={pendingApproval} onDecide={decideApproval} />}
            </>
          )}
        </div>

        <div className="composer">
          <form
            className="composer-input"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <textarea
              id="chat-message-input"
              aria-label="Message"
              aria-describedby="composer-keyboard-help composer-disclaimer"
              aria-keyshortcuts="Enter Shift+Enter"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  if (!pendingApproval) sendMessage(input);
                }
              }}
              placeholder="Ask anything…"
              disabled={busy || Boolean(pendingApproval)}
            />
            <div className="composer-actions">
              <UploadPopover
                documents={documents}
                tasks={tasks}
                onUploadFiles={(files) => uploadFiles(files, true)}
                onAttachSpaceFile={attachSpaceFile}
                onPickTask={(name) => setInput(`#${name} `)}
              />
              <button type="submit" aria-label="Send message" className="icon-button send-button" disabled={!input.trim() || busy || Boolean(pendingApproval)}>
                <ArrowUp size={19} />
              </button>
            </div>
          </form>
          <p className="composer-note" id="composer-keyboard-help">Enter to send · Shift+Enter for a new line</p>
          <p className="composer-note" id="composer-disclaimer">AI can make mistakes. Double-check important details.</p>
        </div>
      </main>
      </Dialog.Root>

      {hasChat && !narrowActivity && (
        <aside className="chat-activity" aria-label="Conversation activity">
          <ActivityPanel activity={shownActivity} documents={documents} />
        </aside>
      )}
      <Dialog.Root open={hasChat && narrowActivity && activityOpen} onOpenChange={setActivityOpen}>
        <Dialog.Portal>
          <div className="app-shell" style={{ display: "contents" }}>
            <Dialog.Overlay className="chat-drawer-overlay" />
            <Dialog.Content className="chat-activity-drawer" aria-describedby={undefined}>
              <Dialog.Title className="sr-only">Conversation activity</Dialog.Title>
              <ActivityPanel activity={shownActivity} documents={documents} />
            </Dialog.Content>
          </div>
        </Dialog.Portal>
      </Dialog.Root>

      {taskLibraryOpen && (
        <TaskLibraryDialog
          tasks={tasks}
          onClose={() => setTaskLibraryOpen(false)}
          onEdit={editTask}
          onChanged={refreshTasks}
        />
      )}

      {taskDraft && (
        <SaveTaskDialog
          draft={taskDraft}
          onClose={() => setTaskDraft(null)}
          onSaved={() => {
            setTaskDraft(null);
            refreshTasks();
          }}
        />
      )}

      {spaceOpen && (
        <SpaceDialog
          onClose={() => setSpaceOpen(false)}
          documents={documents}
          onUploadFiles={(files) => uploadFiles(files, false)}
          onDeleteDocument={deleteDocument}
          onClearDocuments={() => api.clearDocuments().then(refreshDocuments)}
          kgStatus={{ configured: kgConfigured, built: kgBuilt, building: kgBuilding, errors: kgErrors }}
          onBuildKg={buildKg}
          onViewKg={(f) => {
            setSpaceOpen(false);
            setKgViewerFile(f);
          }}
          onDeleteKg={deleteKgHandler}
        />
      )}

      {kgViewerFile && <KgViewerModal filename={kgViewerFile} onClose={() => setKgViewerFile(null)} />}
    </div>
  );
}