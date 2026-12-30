# Terraform describes Cloudflare, its state lies in R2

Date: 2026-12-27 · Status: accepted; what becomes of the server is open (MY-963)

## Context

The buckets, the captcha and the DNS were set up by clicks, so nothing showed what was changed and
when. The author also wants to practise Terraform.

## Decision

`deploy/terraform` describes the R2 buckets with their settings, the Turnstile widget and the DNS
records of the shop. It is one folder with one state, without modules and workspaces.

The state lies in a closed R2 bucket of its own, `swoosh-terraform`, with a key of its own. It holds
the secret of Turnstile, so it never gets into git.

Rejected:

- The state in a file on the author's computer: simpler, but lost with the computer.
- Standing dev and staging environments: a second server, buckets and keys do not pay off for one
  developer. Development runs on the author's computer.
- AWS CDK: it knows only AWS.
- Ansible: too much for one server, whose steps are in `deploy/README.md`.

## Consequences

- What Terraform describes is changed in the code, not in the dashboard: the next `apply` takes a
  click back.
- `prevent_destroy` guards the buckets, the address of the files and the widget, but not when their
  block is removed from the code. A plan is read as a whole before `apply`.
- R2 keeps no earlier versions of the state: if it is lost, everything is imported again.
- The bucket of the state is made by hand and is not described: Terraform needs it to start.
- The server is not described: no provider for its host was found
  ([its record](2026-12-30-server-at-s-host.md)).
- CORS and lifecycle rules can not be imported. `apply` writes them over what the bucket has.
