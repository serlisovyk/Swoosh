# Repository and Workspaces Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`)
> syntax for tracking.

**Goal:** A git repository where `pnpm install` works on a fresh clone and packages can use each
other and one strict TypeScript config.

**Architecture:** pnpm workspaces over `apps/*` and `packages/*`, shared versions in the catalog, one
`tsconfig.base.json` that every package extends. No package exists yet, so the setup is proven by
two throwaway packages that are deleted before the commit.

**Tech Stack:** Node 24, pnpm 12, TypeScript 6.0.

**Spec:** `ai/superpowers/specs/2026-12-22-monorepo-base-design.md`. Linear: MY-814.

Not in this plan: apps, `shared`, `ui`, the linter, Turborepo, CI and agent docs. Each has its own
issue and plan (MY-815 to MY-825).

## Global Constraints

- Node 24, at least 24.15. TypeScript 6.0 in every package.
- `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`,
  `verbatimModuleSyntax`, `isolatedModules`.
- Versions used in more than one package live in the pnpm catalog.
- Line endings are LF on every system.
- No `LICENSE` file and no npm publishing metadata; every package is private.
- Docs, code and commits are in English. Conventional Commits.
- No remote is created. Merging into `main` waits for the author's approval.

## Review Focus

1. A machine with an older Node: the install stops and names the needed version. Task 1, step 5.
2. An `.env` file with secrets: git ignores it, but not `.env.example`. Task 1, step 6.
3. A clone on Windows: text files keep LF. Task 2, step 3.
4. An indexed array element used without a check: the type check fails in every package. Task 1,
   step 7.
5. Traces of the throwaway packages in the lockfile: a clean install changes nothing. Task 2,
   step 2.

---

### Task 1: Repository and workspace config

**Files:**

- Create: `.gitattributes`, `.gitignore`, `.editorconfig`, `package.json`, `pnpm-workspace.yaml`,
  `tsconfig.base.json`, `pnpm-lock.yaml` (generated)

**Interfaces:**

- Produces: package scope `@swoosh/*`; catalog entry `typescript`, used as `"catalog:"`;
  `tsconfig.base.json` in the root, extended as `"../../tsconfig.base.json"`.

- [ ] **Step 1: Create the repository with the documents**

  Create `.gitattributes` with the single line `* text=auto eol=lf`, then:

  ```bash
  git init -b main
  git add .gitattributes ai
  git commit -m "docs: add the monorepo base spec and the workspaces plan"
  git switch -c my-814-workspaces
  ```

- [ ] **Step 2: Create `.gitignore` and `.editorconfig`**

  `.gitignore`: `node_modules/`, `dist/`, `.next/`, `.turbo/`, `storybook-static/`, `coverage/`,
  `*.tsbuildinfo`, `next-env.d.ts`, `.env*` with `!.env.example`, `.DS_Store`,
  `.claude/settings.local.json`, `.claude/worktrees/`, `.superpowers/`.

  `.editorconfig`: root, all files UTF-8, LF, two spaces, final newline, no trailing spaces; trailing
  spaces stay in `*.md`.

- [ ] **Step 3: Create `package.json` and `pnpm-workspace.yaml`**

  ```json
  {
    "name": "swoosh",
    "version": "0.0.0",
    "private": true,
    "description": "Swoosh Store: an online sneaker shop with a storefront, an admin panel and an API",
    "type": "module",
    "packageManager": "pnpm@12.3.4",
    "devEngines": {
      "runtime": {
        "name": "node",
        "version": "^24.15.0",
        "onFail": "error"
      }
    },
    "devDependencies": {
      "typescript": "catalog:"
    }
  }
  ```

  ```yaml
  packages:
    - apps/*
    - packages/*

  catalog:
    typescript: ~6.0.3
  ```

  `devEngines`, not `engines`: pnpm 12 installs with a wrong Node when only `engines` names it.

  No scripts yet: they arrive with the packages they run (MY-823).

- [ ] **Step 4: Create `tsconfig.base.json`**

  ```json
  {
    "compilerOptions": {
      "target": "ES2024",
      "lib": ["ES2024"],
      "module": "Preserve",
      "moduleResolution": "bundler",
      "moduleDetection": "force",
      "noEmit": true,

      "strict": true,
      "noUncheckedIndexedAccess": true,
      "noImplicitOverride": true,
      "noFallthroughCasesInSwitch": true,
      "verbatimModuleSyntax": true,
      "isolatedModules": true,
      "resolveJsonModule": true,
      "skipLibCheck": true
    }
  }
  ```

  A package that emits files or runs in the browser overrides `module`, `noEmit` or `lib` itself.

- [ ] **Step 5: Install, and check the Node limit**

  Run: `pnpm install`. Expected: exit 0, no engine warning, `pnpm-lock.yaml` created.

  Set the version in `devEngines.runtime` to `^99.0.0` and run `pnpm install` again. Expected: exit 1
  with `ERR_PNPM_BAD_RUNTIME_VERSION` and the wanted version. Restore `^24.15.0`.

- [ ] **Step 6: Check the ignore rules**

  Run: `git check-ignore -v .env .env.local apps/web/.env`. Expected: all three are listed.

  Run: `git check-ignore apps/api/.env.example`. Expected: no output, exit 1.

- [ ] **Step 7: Prove the workspace with two throwaway packages**

  Create `packages/probe-a` and `packages/probe-b`, both private, `"type": "module"`, with
  `"typescript": "catalog:"` in `devDependencies` and a `tsconfig.json` that extends
  `../../tsconfig.base.json` and includes `src`.

  - `@swoosh/probe-a` exports `./src/index.ts` with
    `export const sizes: number[] = [40, 41]`.
  - `@swoosh/probe-b` depends on `"@swoosh/probe-a": "workspace:*"`. Its `src/index.ts`:

    ```ts
    import { sizes } from '@swoosh/probe-a'

    export const first: number = sizes[0]
    ```

  Run: `pnpm install`, then `pnpm --filter probe-b exec tsc`. Expected: one error, `TS2322`, because
  `number | undefined` is not assignable to `number`. It proves the link, the types across packages
  and `noUncheckedIndexedAccess`.

  Change the last line to `export const first: number = sizes[0] ?? 0` and run it again. Expected:
  exit 0.

- [ ] **Step 8: Delete the throwaway packages and commit**

  Delete `packages/probe-a` and `packages/probe-b`, then run `pnpm install`.

  Run: `git grep --no-index --exclude-standard -n probe- -- ":!ai"`. Expected: no output.

  ```bash
  git add .gitignore .editorconfig package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json
  git commit -m "build: set up pnpm workspaces and the base TypeScript config"
  ```

### Task 2: README and the fresh clone

**Files:**

- Create: `README.md`

**Interfaces:**

- Consumes: the root config of Task 1.
- Produces: `README.md` with the sections `Requirements` and `Getting started`, extended by later
  issues.

- [ ] **Step 1: Write `README.md`**

  In English, at most 40 lines: the name Swoosh Store; one sentence on what it is; a note that the
  project is being rebuilt from scratch and has no apps yet; `Requirements` (Node 24.15 or newer
  within 24, pnpm 12); `Getting started` with `pnpm install`; a link to the spec. It lists no app,
  package or command that does not exist.

  ```bash
  git add README.md
  git commit -m "docs: add the README"
  ```

- [ ] **Step 2: Install from a fresh clone**

  Clone the repository into a new folder in the system's temporary directory, on the branch
  `my-814-workspaces`, and run `pnpm install --frozen-lockfile` there. Expected: exit 0, no engine
  warning, and `git status --short` prints nothing.

- [ ] **Step 3: Check the line endings**

  In the clone, run `git ls-files --eol`. Expected: every text file shows `i/lf` and `w/lf`. Delete
  the clone.

- [ ] **Step 4: Report**

  Show the author the branch and the results. After the approval: rebase on `main` if it moved,
  `git merge --ff-only`, delete the branch, move MY-814 to `Done`.
