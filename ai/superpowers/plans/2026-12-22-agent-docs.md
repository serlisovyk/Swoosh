# Agent Docs Implementation Plan

**Goal:** One set of rules and one map, so that the first app is already written by them.

**Architecture:** `AGENTS.md` is the entry; it links to `ai/`, where every fact has one home. The
rules start from the earlier projects of the author, cut to what milestones 1 and 2 need.

**Spec:** `ai/superpowers/specs/2026-12-22-monorepo-base-design.md`, "Agent docs". Linear: MY-816.

## Global Constraints

- English, prose wrapped at 100. Tasks and the task template's headings are Russian.
- An unbuilt part is marked as planned and names its task. No command that does not run today is
  presented as working.
- No zod, Prisma, Mongoose or REST rules. No other project of the author is named.
- Nothing is invented for later milestones: GraphQL errors, auth, data fetching and the feature
  folders of the front ends get their rules together with their code.

## Files

| File                           | Holds                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------- |
| `AGENTS.md`                    | Project, stack with its status, where to read, workflow limits, tracker, checks |
| `CLAUDE.md`                    | One import of `AGENTS.md`                                                       |
| `ai/map.md`                    | What is where today, what is planned, what is left out on purpose               |
| `ai/workflow.md`               | The steps of a task, git, the definition of done, the report                    |
| `ai/task-template.md`          | The Russian task structure                                                      |
| `ai/rules/code-style.md`       | General code, TypeScript, files and names, imports                              |
| `ai/rules/api.md`              | Nest layers and folders, validation, configuration, data access, security       |
| `ai/rules/react.md`            | Components, effects, server and client, accessibility                           |
| `ai/rules/css.md`              | CSS Modules, tokens, layout, states                                             |
| `ai/rules/testing.md`          | Test first, what to test, mocks                                                 |
| `ai/rules/docs.md`             | One fact one home, planned marks, limits                                        |
| `ai/decisions/README.md`       | Format, when to add a record, the index                                         |
| `ai/decisions/2026-12-22-*.md` | The five records the spec names                                                 |
| `README.md`                    | A link to `AGENTS.md`                                                           |

## Steps

- [ ] **1. Write the rules, the map, the workflow and the entry files.** Commit
      `docs: add the agent instructions, the map and the rules`.
- [ ] **2. Write the five records and the index.** Commit `docs: record the base decisions`.
- [ ] **3. Write the task template and link the docs from the README.** Commit
      `docs: add the task template`.
- [ ] **4. Check.** Every relative link and every `ai/...` path in backticks resolves; every command
      not marked as planned runs; `grep -riE "zod|prisma|mongoose"` finds only the record that
      rejects them; no prose line is over 100; a fresh reviewer reads the docs as a newcomer.

## Review Focus

- A sentence that presents an unbuilt part as existing.
- Two docs that say the same thing, or say it differently.
- A rule that contradicts the spec.
- A decision written down as the author's that the author never made.
