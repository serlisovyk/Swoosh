# Skills

Playbooks for work that repeats. Plain Markdown, so any agent can read them. A rule says what must
hold; a playbook says in which order to do it.

- [`merge.md`](merge.md): bring an approved branch into `main`.
- [`self-review.md`](self-review.md): read your own diff before handing it over.

A playbook is written after its pattern was built once and is about to repeat, not in advance. The
first ones for code are planned after the sample API module (MY-830).

A new playbook gets a line here and a wrapper for Claude Code, `.claude/skills/<name>/SKILL.md`,
with the same `name` and `description` and one line that points to the playbook.
