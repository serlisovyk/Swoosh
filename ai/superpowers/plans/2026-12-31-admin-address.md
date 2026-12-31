# The admin panel at its own address (MY-980)

No spec: the panel itself does not change, only where it opens.

The task waits for the server of the API (MY-949). The author decided to start without it: the panel
opens at its address, and signing in is checked once the API is there.

## Where the files lie

The panel is a folder of static files. Two places were compared:

|                | Vercel                                   | nginx on the server of the API              |
| -------------- | ---------------------------------------- | ------------------------------------------- |
| Cost           | Free on the plan that the storefront has | Free, on the server that is paid for anyway |
| Setting up     | A project like the one of the storefront | A second domain, certificate and volume     |
| Updating       | By itself after a push of `main`         | A build and a copy to the server by hand    |
| When it is out | Does not depend on the server            | The panel is down together with the API     |

**Vercel**, chosen by the author, who made the project and the domain in it. What nginx would give,
one place less to look at, does not pay for a deployment of our own.

## Steps

1. `apps/admin/vercel.json`:
   - every address that is not a file answers with `index.html`, so a link inside the panel opens;
   - the four headers of the storefront
     ([the decision](../../decisions/2026-12-27-security-headers.md)) and `X-Robots-Tag: noindex`;
   - only `main` is published, as in `apps/web/vercel.json`.
2. `deploy/terraform`: the DNS record of the panel. The author made it by hand in Cloudflare, so it
   is imported, with a block in `imports.tf` that is not committed.
3. Docs: the READMEs, the map, the stack, the decisions about the addresses and the headers, and a
   new one about the place.

Turnstile needs no change: a hostname of a widget covers its subdomains. Nor does the API:
`ADMIN_URL` and the CORS of the buckets already know the address.

## Check

- `vercel.json` against the schema of Vercel; `terraform fmt -check`, `validate` and `plan`: one
  import, nothing else changed.
- `pnpm verify`. The browser tests build and serve the panel themselves and do not read
  `vercel.json`, so they show nothing new here.
- After the merge and the push, at the real address: `/orders?page=2` opens, the headers are there,
  a file of the build is still a file.
- After the merge, `terraform apply` with the import. Not earlier: a run from `main` without the
  block would remove the record.
- After MY-949: a manager signs in and sees the orders, a guest looks around, signing out here signs
  out on the storefront.
