# Agent instructions (legi)

Workspace rules in `../AGENTS.md` also apply (small files, English in code, no em dash, no co-author, minimal UI copy).

legi keeps quotes from the books you read: a static Next.js PWA that talks
straight to Firestore. The only server code is a few Cloud Functions
(AI in P5, the read-aloud voice in P7) - data is protected by `firestore.rules`.

## Read first

- `PLAN-legi.md` - invariants, data model, phases. Follow it phase by phase.
  Do not change an invariant without asking the owner.
- Keep it minimal. New ideas go to "Để sau" in the plan, not into the code.

## Git commits

Format: `<type>(<scope>): <summary>` (Conventional Commits, imperative,
lowercase, no trailing period, <= 72 chars). Add a short body for
non-trivial changes.

Commit only. Do not push unless explicitly asked.

## Code layout: keep files small
- Firestore and Cloud Function calls live in `src/lib/` (`repo.ts`, `ai.ts`), not in
  components.

## UI copy: as little as possible
- In-app guide pages are the exception to minimal UI copy (`src/app/(main)/guide/page.tsx`). Update it with every feature change.

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know
This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
