# Terraform Plan

**Goal:** what is set up by clicks in Cloudflare and Hetzner is described in code, and
`terraform plan` finds no difference between the two. Linear: MY-953.

Atrium has no Terraform to follow. The layout is the usual one: one folder, no modules, no
workspaces.

## Order

The server does not exist yet, and a mistake with it can cost the database, so the work has two
parts:

1. **Now, Cloudflare:** the buckets of R2, the Turnstile widget and the DNS records are already
   there and can be imported at once.
2. **After MY-949 and MY-952, Hetzner:** the server, its firewall, the SSH key and the DNS record of
   the API. `server.tf` arrives with this part: written earlier, it would make every `apply` offer
   to buy a server.

## Files

In `deploy/terraform/`, new:

- `versions.tf`: Terraform and the Cloudflare provider with their versions.
- `backend.tf`: where the state lies.
- `variables.tf`: the ids of the Cloudflare account and zone.
- `cloudflare.tf`: three buckets, the CORS and lifecycle rules of the two that the API uses, the
  address of the public bucket, the Turnstile widget, the DNS records of the storefront, of Resend
  and of DMARC.
- `.env.example`: the token of Cloudflare, the key and address of the state bucket, the two ids.
- `.terraform.lock.hcl`: written by `terraform init`, kept in git.

Outside: `.gitignore` gets `.terraform/`, state and plan files; `deploy/README.md` the commands;
`ai/map.md`, the stack in `AGENTS.md`, a decision record.

## Choices to approve

- **The state lies in R2**, in a bucket of its own, `swoosh-terraform`, closed, with a key of its
  own. It holds the secret of Turnstile, so it never gets into git. A file on the author's computer
  is simpler, but is lost with the computer, and then everything is imported again. The bucket is
  made by hand: Terraform can not keep its state in what it has yet to create.
- **Keys come from the environment**, from `deploy/terraform/.env`, which git ignores.
- **`prevent_destroy`** on the buckets and the widget, later on the server: losing them costs files
  or changes the keys of the shop.

## Steps of part 1

1. Write the files; `terraform fmt -check` and `terraform validate` pass without any key.
2. The author makes the bucket, its key and a token of Cloudflare limited to R2, Turnstile and the
   DNS of the zone, and fills `.env`.
3. `import` blocks in `imports.tf`, which is not committed: it is needed once.
4. Read the plan: nothing is destroyed or replaced. The CORS and lifecycle rules can not be
   imported, so they show as new; before `apply` they are compared with the dashboard, because
   `apply` overwrites them.
5. The author approves the plan, then `apply`. A second `plan` shows no changes.
6. A small change is applied and seen working: the address of the files refuses TLS older than 1.2.
7. The shop still works: a photo is uploaded and opens, the captcha is accepted, a letter arrives.

## Part 2, in short

The server is imported with `prevent_destroy`, `delete_protection`, and `ssh_keys` ignored, because
a change of the list replaces the server. The temporary server of the task is a second resource in a
file that is not committed; it is removed by deleting that file.

## Left out

- A check of Terraform in CI: the task does not ask for it, and `plan` there would need the keys.
- The records of the personal site, and Vercel, Resend and Stripe themselves.
