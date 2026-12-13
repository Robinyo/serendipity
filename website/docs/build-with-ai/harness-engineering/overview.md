# Overview

> How Hermes (running qwen4:35b-a3b, served by Ollama on the Mac Mini over Thunderbolt) is wired together as a coding harness for this repository.

## Topology

```
MacBook Air (host, 32 GB, 192.168.2.2)
  └── Hermes desktop app
        └── qwen4:35b-a3b  (primary agent — Ollama on Mac Mini, via Thunderbolt)
              ├── reads .hermes.md  (repo-level instructions)
              ├── reads .knowledge/  (canonical project knowledge)
              ├── loads skills  (on demand, by topic)
              ├── uses memory  (persistent cross-session facts)
              ├── uses session_search  (recover earlier turns)
              └── calls the Mac Mini over Thunderbolt for inference

Mac Mini (inference host, 64 GB, 192.168.2.1)
  └── Ollama
        ├── qwen4:35b-a3b  (primary agent model)
        └── qwen3.8:27b    (also available on the same endpoint)
```

**Model roles:**

| Model         | Where                                         | Role                                                                           | Notes                                                                  |
|---------------|-----------------------------------------------|--------------------------------------------------------------------------------|------------------------------------------------------------------------|
| qwen4:35b-a3b | Ollama on Mini, `http://192.168.2.1:11434/v1` | Primary agent — version-specific work, authoritative decisions, doc authorship | Served locally over Thunderbolt; 64K context (`ollama_num_ctx: 64000`) |
| qwen3.8:27b   | Ollama on Mini, same endpoint                 | Also available on the same endpoint                                            | Listed in `custom_providers`                                           |

The primary agent is now `qwen4:35b-a3b`, served by Ollama on the Mac Mini over the Thunderbolt link — not a cloud API. Because it runs locally, the `.continue/rules/serendipity-versions.md` file is the source of version hints (Spring Boot 4, Angular v22, Java 25) for the model; the model is not assumed to know those versions from training alone.

## What each layer contributes

### `.hermes.md` — repo-level instructions (root)

`/.hermes.md` (4,552 bytes, last updated 2026-09-16).

This is the equivalent of the [Learn Harness Engineering](https://walkinglabs.github.io/learn-harness-engineering/en/) course's `AGENTS.md`/`CLAUDE.md`. 

It tells Hermes:
- The repo has a canonical knowledge layer in `.knowledge/` (Open Knowledge Format monorepo), separate from the rendered `website/docs/` Docusaurus site.
- The `.knowledge/` files are the single source of truth for project facts, decisions, and architecture. `website/docs/` is a rendered, procedural layer.
- The index of what lives where: `.knowledge/index.md`, `.knowledge/log.md` (ADR log), `.knowledge/backend/`, `.knowledge/frontend/`, `.knowledge/integration/`.
- Source-of-truth rules: Party Service entity model is authoritative; no Serendipity `User` table (Keycloak users only); identity attributes live in the ID token; `username` not `preferred_username`; `manager` attribute semantics.
- The two-layer model: `.knowledge/` (canonical) vs `website/docs/` (rendered).
- Open items and what's deferred.

### `.knowledge/` — canonical project knowledge

`/.knowledge/` is the Open Knowledge Format monorepo. When Hermes needs a project fact — architecture decision, security model, backend/frontend structure, API contracts — it reads the relevant `.knowledge/` file first, not memory or inference.

| File                                      | What it is                                                                                 |
|-------------------------------------------|--------------------------------------------------------------------------------------------|
| `.knowledge/index.md`                     | Global monorepo map and entry point                                                        |
| `.knowledge/log.md`                       | Architecture decision log (ADR-0001 through ADR-0005)                                      |
| `.knowledge/backend/index.md`             | Spring Boot backend architecture: modules, build, runtime topology                         |
| `.knowledge/backend/security.md`          | Security model: Keycloak, two-token model, roles, groups, `manager` attribute, enforcement |
| `.knowledge/frontend/index.md`            | Angular 22 + BFF flow + token relay + `/api.me`                                            |
| `.knowledge/integration/api-contracts.md` | API contract layer (placeholder in v1; current surface + target state)                     |

The `.knowledge/` layer serves the same role as the tutorial's "system-of-record docs" — it is the place Hermes checks before inferring or recalling.

### Skills — on-demand specialised knowledge

Skills are Hermes's mechanism for loading specialised workflows when a task matches. When a session touches a task type that has a skill (debugging, testing, code review, documentation consistency, GitHub operations, and a few others), the skill loads and carries the user's preferred approach and quality standards for that task type.

Skills resolve from several sources at a fixed precedence — **project > profile > create_dir > external** — so a project-local skill overrides a same-named profile skill. For this repo, two sources matter:

| Source              | Where                                                 | When it loads                                                              |
|---------------------|-------------------------------------------------------|----------------------------------------------------------------------------|
| Profile (app-level) | `~/.hermes/skills/`                                   | Always — ships with the Hermes profile                                     |
| Project-local       | `<repo>/.hermes/skills/` and `<repo>/.agents/skills/` | Only when the repo is trusted **and** the session's cwd resolves inside it |

Project-local skills are the newer capability: they let the repo carry its own skills. But Hermes will not auto-source them from an arbitrary git clone — that would be a prompt-injection vector — so they load only under two conditions:

1. **Trust:** the repo root is listed in `skills.trusted_project_dirs`, set by `hermes skills trust <repo>` (which writes to `~/.hermes/config.yaml`).
2. **Working directory:** the session's effective cwd resolves inside that repo. Hermes resolves cwd through a ladder — session-bound cwd → the surface's `TERMINAL_CWD` → process cwd — and treats `$HOME` itself as a non-project, so a session started from the home directory sees no project skills even when the repo is trusted.

The repo therefore doesn't enumerate skills as config — skills are an orthogonal layer the harness calls on when relevant. Serendipity carries project-local skills under `.agents/skills/` (e.g. `frontend/angular-developer`); they become available to Hermes only once the repo is trusted and the session starts inside it.

### `.continuerc` + `.continue/rules/` — version guidance for local models

`/.continuerc` (project root) configures the two Ollama models on the Mac Mini:

```json
{
  "models": [
    {
      "title": "Qwen4 35b a3b",
      "model": "qwen4:35b-a3b",
      "provider": "ollama",
      "apiBase": "http://192.168.2.1:11434"
    },
    {
      "title": "Qwen 3.8 27b",
      "model": "qwen3.8:27b",
      "provider": "ollama",
      "apiBase": "http://192.168.2.1:11434"
    }
  ],
  "customInstructions": [
    "This project uses Angular 22.1.1, Spring Boot 4.0.1, Spring Cloud 2025.1.0, and Java 25.",
    "Always consult .continue/rules/serendipity-versions.md and .knowledge/ for version-specific guidance before answering.",
    "Qwen 3.8 27b and Qwen4 35b a3b are both local models; version-specific APIs and behavior should still be verified against the repo, as training data may not cover Spring Boot 4, Angular v22, or Java 25.",
    "Use Qwen 3.8 27b for quick code structure, refactoring, and style checks; use Qwen4 35b a3b for heavier reasoning, multi-file edits, and code review.",
    "When answering a version-specific question, include the relevant doc excerpt or API signature from .continue/rules/serendipity-versions.md or .knowledge/ in your response context."
  ]
}
```

`/.continue/rules/serendipity-versions.md` (~11.5 KB, 206 lines) is the version guidance document the local models read. It is grounded in the actual project files and covers:

- Angular v22.1.1, Spring Boot 4.0.1, Spring Cloud 2025.1.0, Java 25
- Serendipity security model (Keycloak, two-token model, roles, groups, `manager` attribute)
- Role tiers (partner → analyst) and the sample org (Shane Longman)
- The `.knowledge/` doc map
- Model-selection guidance (qwen4:35b-a3b vs qwen3.8:27b) — when to use which
- The resolved `username` vs `preferred_username` note (line 55 of `application.yml`)

This layer exists because the Mini's models can't rely on pre-training for Spring Boot 4 / Angular v22 / Java 25. The rules file is the system-prompt-equivalent that gives them version hints.

### Memory — persistent cross-session facts

Hermes memory carries facts across sessions. For Serendipity, the memory entries include:

- The user is Rob Ferguson — owner of GitHub repo `Robinyo/serendipity` (open source Customer Engagement Platform, GNU AGPL v3.0).
- Preference: do not push to GitHub unless explicitly asked — user controls when local changes go remote.
- Preference: read short markdown doc files before assuming they're stubs.
- Serendipity docs structure: two new docs planned (high-level Identity overview; User Provisioning design doc).
- User is precise about Keycloak/OIDC terminology and expects corrections to be consistent across the whole document.
- The Mermaid bold-label convention: `**text**` inside backtick-quoted `" "` strings.
- The `manager` attribute resolution approach (Option A: LDAP DN → Keycloak sub at import time, via `description`-as-sub-carrier + DN-based lookup).
- The Shane Longman sample org structure (DIT, users, roles, groups, reporting lines, resolved KC subs).
- Credentials are [REDACTED] in all docs and summaries.

Memory is for facts that apply to _every_ session regardless of task. Procedures and workflows belong in skills, not memory.

### Session continuity — compaction + session_search

Hermes uses context compaction to keep long sessions tractable. When a session is compacted, the earlier turns become a summary/reference (the "Historical Task Snapshot" format), and the model is expected to treat it as background, not as active instructions.

`session_search` is the tool for recovering detail from compacted sessions. When the summary omits something the model needs (exact command output, file contents, error text, earlier reasoning), it can recover it with `session_search(query='<keywords>', session_id='...')`.

This is the Serendipity equivalent of the tutorial's session handoff and progress log — but it is Hermes-managed, not a repo file. There is no `claude-progress.md` or `session-handoff.md` in the repo; the handoff is the compaction summary, and recovery is via session_search.

### No feature_list.json, no init.sh, no evaluator rubric

Compared to the tutorial's recommended minimal pack:

| Tutorial file              | Serendipity equivalent              | Status                                                                  |
|----------------------------|-------------------------------------|-------------------------------------------------------------------------|
| `AGENTS.md` / `CLAUDE.md`  | `.hermes.md`                        | ✅ Exists — repo-level instructions                                      |
| `feature_list.json`        | —                                   | ❌ Not present — work is tracked via git commits + session context       |
| `claude-progress.md`       | session compaction + session_search | ✅ Functionally present, but Hermes-managed, not a repo file             |
| `init.sh`                  | —                                   | ❌ Not present — no bootstrap script; Hermes starts from the desktop app |
| `session-handoff.md`       | session compaction summary          | ✅ Functionally present                                                  |
| `clean-state-checklist.md` | —                                   | ❌ Not present                                                           |
| `evaluator-rubric.md`      | —                                   | ❌ Not present                                                           |

The gaps are intentional or incidental:

- **No feature_list.json:** Serendipity work is small enough and tracked via git that a formal feature list hasn't been needed. Work items surface as user requests in-session and as local commits.
- **No init.sh:** Hermes starts from the desktop app; there is no "bootstrap this repo for coding agents" step. The repo is already configured for Hermes ( .hermes.md, .knowledge/, .continuerc, skills).
- **No clean-state-checklist / evaluator rubric:** Not yet needed. The tutorial's guidance is that these become valuable when the repo grows into a longer-running system with multiple domains, active plans, quality scoring, and reliability policies — the `openai-advanced/` pack. Serendipity has not reached that point.

## How a typical session flows

1. **Start:** Hermes (qwen4:35b-a3b) is already running in the Serendipity desktop project. The `.hermes.md` and `.knowledge/` layers are in context.
2. **User request arrives:** qwen4:35b-a3b reads the request, checks `.knowledge/` for relevant project facts, and decides whether a skill applies.
3. **Skill load (if applicable):** A skill is loaded if the task matches a specialised workflow (e.g. systematic debugging, TDD, code review). The skill carries the user's preferred approach for that task type.
4. **Version-specific work:** qwen4:35b-a3b handles version-specific correctness (Spring Boot 4, Angular v22, Java 25). Because it runs locally, version hints come from `.continue/rules/serendipity-versions.md` rather than from training knowledge alone. No RAG needed.
5. **Second opinion (optional):** If a code task benefits from a second opinion, the other model on the same Ollama endpoint (qwen3.8:27b) can be consulted. It reads `.continue/rules/serendipity-versions.md` first for version hints, then responds. Its recommendations are treated as opinions to weigh, not as authoritative — the primary model validates against the actual project files and `.knowledge/`.
6. **Changes:** Edits are applied to files, verified with reads and terminal commands (git, builds, tests), and committed locally when the user asks. Pushing to GitHub is the user's decision — the assistant does not push.
7. **Session end / compaction:** When the session grows long, Hermes compacts the context. The summary becomes background reference; detail is recoverable via session_search.

## What the tutorial's harness-engineering lens highlights

The tutorial's core idea: make a coding agent work across multiple sessions without constantly re-deriving setup, status, and scope. Serendipity's current approach addresses this through:

- **`.hermes.md` + `.knowledge/`:** setup and project facts are documented once, in canonical layers, and read at session start. The agent doesn't re-derive the security model, the role tiers, the sample org structure, or the DIT layout from scratch.
- **Skills:** recurring task types (debugging, testing, review, documentation consistency) have defined approaches that load on demand, so the agent doesn't rediscover the preferred method each time.
- **`.continuerc` + `.continue/rules/`:** the local models get version hints so they don't silently give version-invalid advice.
- **Memory:** cross-session facts (user identity, preferences, sample org details, credential policy) persist without re-derivation.
- **Session compaction + session_search:** long sessions stay tractable, and earlier detail is recoverable rather than lost.

The main thing the tutorial's lens surfaces as a gap: Serendipity does not have an explicit, repo-file-based "current state" artifact (the tutorial's `feature_list.json` / `claude-progress.md`). Work state lives in git (commits) and in-session (context), not in a tracked file that a future agent could read to reconstruct where things stand. Whether that gap matters depends on whether multi-session work becomes numerous enough that "where did we get to?" becomes a recurring friction.

## Open items

- Whether to add a lightweight `docs/harness-engineering/feature-state.json` (or similar) to make in-progress work reconstructable across sessions — the tutorial's `feature_list.json` equivalent. Currently unused; the user has not asked for it.
- Whether to add a `docs/harness-engineering/clean-state-checklist.md` — the tutorial's checklist for clean exits. Currently unused.
- Whether to add an `docs/harness-engineering/evaluator-rubric.md` — the tutorial's quality-scoring rubric. Currently unused.
- The `openai-advanced/` pack (system-of-record docs, agent-first governance templates) is the tutorial's recommendation for when the repo grows into a longer-running system with multiple domains, active plans, quality scoring, and reliability policies. Serendipity has not reached that point; the minimal pack's gaps above are consistent with that.

## References

### Files Referenced

- `.hermes.md` — repo-level instructions (root)
- `.knowledge/` — canonical project knowledge (Open Knowledge Format monorepo)
- `.continuerc` — Ollama model config for the Mac Mini
- `.continue/rules/serendipity-versions.md` — version guidance for local models
- Hermes memory — persistent cross-session facts (profile-level, not repo files)
- Hermes skills — on-demand specialised workflows (profile-level and, when the repo is trusted, project-local under `.agents/skills/`)

### Harness Engineering

* GitHub: [Learn Harness Engineering](https://github.com/walkinglabs/learn-harness-engineering)
* Walkinglabs: [Hands-On Harness Engineering](https://hands-on-harness-engineering.com/)
* GitHub: [Awesome Harness Engineering](https://github.com/walkinglabs/awesome-harness-engineering)
* Zhiqiang Shen's website: [Dive into Claude Code: The Design Space of Today’s and Future AI Agent Systems](https://zhiqiangshen.com/projects/Claude_Code_Report/Claude_Code_Report.pdf)
* GitHub: [NG Agentic Engineering](https://github.com/L-X-T/ng-agentic-skills)
