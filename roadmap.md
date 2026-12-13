# Migration tasks
- [x] Restore the missing browser-assistant hook dependency and verify the build, tests, and chat preview.
- [x] Review the updated shared_backend.py without applying it; identify model/tool compatibility, private retrieval, and ingestion risks.
- [x] Restore the missing declared MCP dependency and verify the preview build.
- [x] Enable private title/content chat search from landing and conversation sidebars; verify matching and isolation.
- [x] Verify keyboard focus, sidebar drawer/menu navigation, suggestions, and attachment/composer navigation.
- [x] Apply and verify the minimal neutral chat screen, multiline composer, and mobile navigation.
- [x] Preserve DigiFlex-AI interface and original API contracts in TanStack.
- [x] Store new conversations, tasks, documents and semantic passages in private Cloud workspaces.
- [x] Verify real Groq chat, approvals and recovery, saved tasks, PDF/TXT retrieval, downloads, CRUD and browser isolation.
- [x] Port graph extraction/deduplication and interactive viewer; verify pure graph rules.
- [ ] Import original conversations/document/task records (waiting for CSV/JSON exports; SQLite binary record filter rejected).
- [ ] Import original private file bytes (waiting for upload into the owner's Space).
- [ ] Verify full Neo4j graph flow (credentials skipped; HTTPS query availability unverified).
- [ ] Restore web research (DuckDuckGo blocks automated searches; needs compatible search connection or restored access).
- [ ] Restore scanned-document/image OCR and legacy XLS parsing (needs compatible OCR service; convert XLS to XLSX).
- [ ] Verify optional OpenAI graph fallback if used (waiting for credentials and Neo4j).
- [ ] Verify published cutover (waiting for publication).
- [x] Add optional sign-in (Google, Lovable), account linking, a read-only assistant connection and browser-assistant tools; verified linking, access rules and sign-in return in the preview.
- [ ] Verify a real assistant connecting end to end (waiting for publication; Google sign-in and approval not exercised in preview).

# Agent Skills frontend
- [x] Design and verify integrated library, details, six-step builder and SKILL.md preview.
- [ ] Connect persistence, test execution, publishing, versions and chat skill events (waiting for a reachable backend; owner confirmed localhost only, and uploaded service needs workspace/auth isolation before private production use).

- [x] Review the four uploaded Python files and match generated definitions and skill-selection events to their contracts.

# Conversation activity panel
- [x] Right-side panel per chat with Plan, Skills, Tools, Your files and Generated files; tools and attached files restored from saved history.
- [ ] Fill Plan, Skills and Generated files (waiting for a backend that records plans, skill selections and generated files per conversation).
