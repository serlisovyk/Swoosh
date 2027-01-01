# Server with Ansible: plan

**Goal:** one playbook turns a bare Ubuntu 24.04 into the server of the API, and the API answers at
`https://api.swoosh.serlisovyk.dev`. Linear: MY-949.

No spec: nothing changes for a visitor or a client of the API. Atrium has no server to follow.

## Files

In `deploy/ansible/`, new:

- `inventory.yml`: one host, `api.swoosh.serlisovyk.dev`, with the user `swoosh`.
- `server.yml`: the playbook, two plays. No roles, no `ansible.cfg`.

Outside: `deploy/terraform/cloudflare.tf` gets the `A` record of the API, not proxied;
`deploy/README.md` gets the way from a bare server to a running API; a decision record; the docs
listed in the task.

## The playbook

**Play 1, "Access"**, connects as `first_user`, or as `swoosh` when it is not given:

- the user `swoosh` with the author's public key from `~/.ssh/id_ed25519.pub`, with `sudo`.

**Play 2, "Server"**, connects as `swoosh`:

- SSH: no root, no passwords. The file is `/etc/ssh/sshd_config.d/00-swoosh.conf`: the first value
  found wins, and hosts often put their own `50-cloud-init.conf` there. `sshd -t` checks it first.
- `ufw`: 22, 80 and 443, the rest is refused. The rule for 22 comes before the firewall is on.
- `unattended-upgrades`, with a reboot at 04:30 when an update needs one.
- On the first run every package is updated, with a reboot when one is needed: the image of the host
  was from April 2024.
- No swap: the image of the host comes with 2 GB of it.
- `docker.io`, `docker-compose-v2` and `cron` from Ubuntu; `swoosh` is in the group `docker`.
- `/opt/swoosh`: `docker-compose.yml`, `nginx/` and `.env`. `.env` has the mode 0600, and its task
  prints nothing, also with `--diff`.
- A daily cron job: `certbot renew`, then `nginx -s reload`; its output goes to the system log.

The first run is `ansible-playbook -i inventory.yml server.yml -e first_user=root`, every later one
is the same without `-e`.

The playbook does not start the containers: the first start needs a certificate and migrations, and
new versions are the work of MY-951.

## Choices

1. **No rehearsal before the order:** the author's choice. The playbook runs for the first time on
   the bought server. A virtual machine on the computer would find mistakes earlier, but is one more
   thing to set up. Nothing valuable is on the server yet, and a reinstall brings it back.
2. **`ansible-lint` is the check**, run by hand like `terraform validate`. It includes the syntax
   check and also finds tasks that always report a change. It is not in `pnpm verify` or CI: Ansible
   does not run on Windows.
3. **The image of the API goes over SSH** until MY-951: `docker save` on the computer, `docker load`
   on the server. A registry would be set up now for one use, and a build on 2 GB may run out of
   memory.
4. **Two plays instead of one.** The second one logs in as the new user, so root is closed only
   after that login has worked. A mistake in the key stops the run with root still open.
5. **`sudo` without a password for `swoosh`.** The group `docker` already equals root, so a password
   would protect nothing and would be asked on every run.
6. **Docker from Ubuntu, not from Docker's own repository:** no foreign key and source, and its
   security updates come by themselves. The price is a version some months behind; today it is
   Docker 29.1 and Compose 2.40, enough for our file.
7. **The reboot at night.** The API is away for about a minute. Without it a fix of the kernel waits
   until somebody remembers.

## Order of work

Before the order:

1. `docs:` this plan.
2. `feat:` `inventory.yml` and `server.yml`; `ansible-lint` passes.
3. `docs:` `deploy/README.md`: the tools, the playbook, the image, the certificate, the migrations,
   the first administrator.
4. `docs:` the decision record; Ansible leaves the rejected options of the record about Terraform;
   the stack and the checks in `AGENTS.md`, the map.

The author orders the server when this part is ready. The same day, while the money can be returned:

5. Look at the country, IPv4, memory, disk, the start of Docker, a reinstall and a firewall in the
   dashboard of s-host.
6. `feat:` the record in Terraform. The author reads the plan before `apply`.
7. The author does once by hand what the playbook does, task by task, and the first start: to
   understand each step, and to see that the server itself is fine.
8. Ubuntu is reinstalled, and everything is done again by the playbook and the README. What fails is
   corrected in the commit it belongs to.
9. The administrator, the webhook of Stripe, the bot of Telegram.
10. `docs:` the marks that the server is planned are removed.

The branch stays open between the two parts.

## What the author does

- Before step 8: Ansible 14 in WSL by `pipx`, and the SSH key in the home folder of WSL. On the disk
  of Windows every file is open to all, and `ssh` refuses such a key. Ansible 15 needs Python 3.13,
  and Ubuntu 24.04 has 3.12.
- Before step 7: the empty values of `deploy/.env`.
- The order and the payment, the key at s-host, the bot at `@BotFather`, the webhook in Stripe.

## Check

Before the order `ansible-lint` only: it finds mistakes of form, not of behavior.

On the server, next to every point of «Готово когда»:

- The second run of the playbook says `changed=0`.
- Root and a password are refused; only the three ports answer from outside.
- After a reboot the swap is on and `/health` answers 200 without a hand.
- The output of a run with `--diff` holds no value of `.env`.
- The cron job, started by hand, reloads nginx, and its output is in the system log.

`terraform fmt -check` and `terraform validate`, `pnpm verify`. There is no code, so no new test.

## Left out

- `fail2ban`: with passwords off there is nothing to guess.
- The start and the update of the API by Ansible, and a run from GitHub Actions: MY-951.
- **For MY-951:** the playbook copies `.env` with `API_IMAGE` in it. Once a deploy writes the tag on
  the server, a run of the playbook would bring an old tag back, so the tag has to leave `.env`.
