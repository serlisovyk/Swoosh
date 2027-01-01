# Plan: Terraform in files by topic (MY-1074)

There is no spec: nothing changes in Cloudflare, only the place of the code.

## Files

`deploy/terraform/cloudflare.tf` is split. Terraform reads every `.tf` of the folder as one, so the
names of the files mean nothing to it:

- `locals.tf`: the domains, which the other three use.
- `r2.tf`: the buckets, the address of the files, the CORS and lifecycle rules.
- `turnstile.tf`: the widget.
- `dns.tf`: the records.

In `r2.tf` the rule for abandoned uploads, written twice, and the seconds of a day become `locals`.

`deploy/README.md` gets the new files.

## Choices

- The resources keep their names. A new name means "remove and create" to Terraform, unless a
  `moved` block says otherwise.
- No module for the buckets. What repeats is four lines; the buckets differ in their rules, and the
  module would be longer than what it replaces.
- The DNS records stay separate blocks: the author's decision.

## Order of work

1. `docs:` this plan.
2. `refactor:` the split, blocks moved as they are.
3. `refactor:` the common rule and the seconds of a day.
4. `docs:` the README.

## Check

- `terraform fmt -check`, `terraform validate`, `pnpm verify`.
- Every block of the old file is in exactly one new file, unchanged.
- `terraform plan` on the real state says "No changes". It needs the keys of the author.
