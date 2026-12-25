# Dependency checks and CodeQL (MY-924)

CI finds a known hole in a library and a dangerous place in the code. Decided by the author: a high
or critical vulnerability in what goes to production fails CI, everything else only warns.

## Files

- `.github/workflows/audit.yml`: on every push and weekly. `pnpm audit` reads only the lockfile, so
  nothing is installed. First `pnpm audit --prod --audit-level high`, which fails the job, also when
  the registry does not answer. Then `pnpm audit` of everything with `continue-on-error`: the run
  shows that the step failed, the job stays green.
- `.github/workflows/codeql.yml`: TypeScript, on push to `main` and weekly, no build.
- `AGENTS.md`, `ai/map.md`, `ai/rules/code-style.md`: the checks and how a finding is put off.

Two files beside `ci.yml`: a weekly schedule there would run every job again or need a condition on
each, and the two new workflows have different triggers and permissions.

## Findings of today

Only what an update inside the declared ranges removes is changed, in the lockfile: `@nestjs/cli`
for `minimatch`. The rest needs a new major version of a development tool and stays a warning.

## Check

- The commands of the workflow, run locally.
- A package with a critical vulnerability added to `apps/api` with `--lockfile-only`: the first
  command fails. Then undone.
- A registry that does not answer: the first command fails.
- `pnpm install --frozen-lockfile` and `pnpm verify`.
