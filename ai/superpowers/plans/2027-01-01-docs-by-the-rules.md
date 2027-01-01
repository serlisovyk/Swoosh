# Plan: the docs by their own rules (MY-1081)

There is no spec: only documents change, and no rule changes its meaning.

## Files

- `ai/rules/api.md` (243 lines) keeps folders, layers, GraphQL, input, limits, settings, security
  and access. `api-data.md` takes the database, files and the journal; `api-jobs.md` takes
  background jobs, emails and Telegram.
- `ai/rules/react.md` (203 lines) keeps components, folders, state, `@swoosh/ui` and accessibility.
  `react-data.md` takes requests, data in both apps, personal data, forms, and the line between
  server and client.
- `AGENTS.md` names the new files.
- The decisions: `accepted` for all that is in force and built, as their README says, instead of
  four other wordings. The record about the checks of the storefront speaks of what CI runs, not of
  what it will run.
- `ai/skills/README.md`: the promise tied to MY-830 goes.

## Choices

- Sections move whole and word for word. Only a reference to a section that is now in another file
  becomes a link.
- The name of a rules file starts with its area, so the files of one area stand together.

## Order of work

1. `docs:` this plan.
2. `docs:` the rules of the API; the rules of React; the statuses. A commit each.

## Check

- The sorted lines of the old file and of its parts are the same, but for the new headings and
  links.
- Every relative link leads to a file; `pnpm format:check`.
