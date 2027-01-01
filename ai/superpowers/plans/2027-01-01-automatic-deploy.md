# Plan: the API is deployed by itself (MY-951)

**Goal:** a push of `main` with green checks brings the new API to the server. An error makes the
run on GitHub red and leaves the earlier version running.

No spec: nothing changes for a visitor or a client of the API. Atrium has no deploy to copy.

## Files

- `.github/workflows/ci.yml`: the job `deploy` after the three jobs of checks, only on `main`.
- `deploy/deploy.sh`, new: brings one version to the server. It lies in `/opt/swoosh`.
- `deploy/known_hosts`, new: the public key of the server, so that GitHub talks to no other one.
- `deploy/docker-compose.yml`: the image is always `swoosh-api`; `API_IMAGE` leaves `.env.example`
  and the real settings.
- `deploy/ansible/server.yml`: copies the script and lets the key of the deploy in.
- Docs: `deploy/README.md`, `ai/map.md`, `AGENTS.md`, `ai/rules/git.md`, `ai/rules/api.md`,
  `ai/skills/merge.md`, a decision record and its line in the list. `ai/workflow.md` already sends
  to the last two rules.

## On GitHub

1. Build the image, push it as `ghcr.io/serlisovyk/swoosh-api:<commit>` with the token that GitHub
   gives to every run. Plain `docker` commands, no new action.
2. `ssh swoosh@<API_DOMAIN> <commit>`. The code of the script is the result of the job.

On `main` a new push no longer cancels the run before it: it waits, and of several waiting only the
last stays. So two deploys never meet and a started one is not cut. Branches keep the old behavior.

## On the server

`deploy.sh <commit>`:

1. Wait for a deploy that still runs. Remember the image that runs now, delete the images of other
   versions, because the disk is 30 GB and GitHub keeps them all, and pull the new one.
2. `backup.sh`. Without a copy there is no deploy.
3. Name the new image `swoosh-api`, apply its migrations while the earlier version still works.
4. `docker compose up -d --wait api`: Compose waits for `/health`.

An error at any step gives the name `swoosh-api` back to the earlier image, starts it if it was
replaced, and ends with a code that is not 0. GitHub writes a letter about a red run itself.

**The way back** is the same command by hand with an earlier commit. Its migrations are all in the
database already, so none runs.

## Choices

- **Every push of `main` is deployed**, documents too. Skipping needs a list of folders, and a list
  that misses one leaves an old API with nobody told. The price is a pause of a few seconds.
- **The name `swoosh-api` instead of `API_IMAGE`.** The playbook copies the settings, so a tag in
  them would bring an old version back. No file with the current version is needed.
- **The image is public**, as the code is. Otherwise the server needs a token of GitHub, and private
  images have a limit of space. The settings are not in it: `.dockerignore` leaves every `.env` out.
- **The key of the deploy can only run `deploy.sh`** (`command=` and `restrict` in
  `authorized_keys`), and the script takes nothing but a commit. Who steals it gets no shell.
- **The playbook stays for the rest.** A change of Compose, nginx or the scripts reaches the server
  by a run of the playbook, before the push.

## Order of work

1. `docs:` this plan.
2. `feat:` the name of the image, the script.
3. `feat:` the playbook: the script and the key.
4. `ci:` the job.
5. `docs:` the README with the way back, the rules: a push of `main` is a release, and a migration
   suits the earlier version too, so a column is removed one release after the code stopped using
   it.

## Check

Tried before the plan: Compose replaces a container when the name leads to another image; a version
that crashes fails in 5 seconds, and the earlier one comes back by its id. `drizzle-orm` chooses
migrations by name, so an older image finds nothing to apply.

On this computer, with containers and a registry of its own: a good deploy; a version that crashes;
one that answers nothing on `/health`; a broken migration; a failed copy; a commit that does not
exist; a wrong argument; the way back. After each: which version runs, the exit code, the images
left. How long the API is away.

On GitHub and the server, with the author: the first deploy; a commit that does not exist; the key
refuses a shell; the way back to the version before and forward again.

`pnpm verify`, `ansible-lint`.

## What the author does

1. Creates the key in WSL and puts its private half into the secrets of the repository on GitHub, as
   `DEPLOY_SSH_KEY`.
2. Runs the playbook from the branch, before the merge.
3. After the first push, if GitHub made the image private, makes it public in the settings of the
   package and starts the failed job again.

## Known limits

- Vercel does not wait for the checks, so for about ten minutes the site and the panel can be newer
  than the API.
- The way back returns the code, not the database.
- A version broken on purpose is tried on this computer only: on `main` it would take a broken
  commit in the history.
