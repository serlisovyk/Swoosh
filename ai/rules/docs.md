# Docs

Docs are read at the start of every task, so they stay short. The code shows how; the docs say where
(`ai/map.md`), what must hold (`ai/rules/`) and why (`ai/decisions/`).

- **One fact, one home.** Search before you add a fact; link to it instead of repeating it.
- **Planned is marked.** An unbuilt app, package, command or file is never described as existing. A
  planned mark names its task or milestone, and the task that builds the part removes the mark.
- **No history.** No measurements, check logs or "since MY-..." in rules and the map. They belong to
  commits, plans and the tracker.
- **Only what the project uses.** A rule for a tool arrives with the tool.
- **Name things, not paths,** where that is enough: paths change more often than names.
- **Update what the change made wrong**, in the same branch: something added, moved or removed goes
  to the map; a new pattern to its rule; a lasting choice to a decision; setup and scripts to
  `README.md`.
- **Links work.** A moved file takes every link to it along.
- **Size.** A rules file has at most about 150 lines, the map 100, a decision 50. A file that
  outgrows this is split by topic; a rule is not cut to fit.
- **README is for people**: what this is, how to run it. Agent rules do not go there.
- Prose wraps at 100 characters.
