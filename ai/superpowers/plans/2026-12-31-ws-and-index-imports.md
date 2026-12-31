# The `ws` override and imports through the index (MY-1071)

No spec: nothing changes for a person or a client of the API.

## `ws`

`pnpm audit --prod` finds four high vulnerabilities in `ws` 8.23.0, which comes with
`@nestjs/graphql`. The newest one, 14.3.2, asks for exactly 8.23.1, still a vulnerable version, so
an update of Nest does not help. An override of `@nestjs/graphql>ws` takes 8.23.4, the version that
the rest of the workspace has already. It goes away when Nest asks for 8.23.4 or later.

- _Put off in `audit.ignore`._ The API opens no WebSocket, so the risk is small. But the fix is a
  patch version and costs one line.

## Imports

`utils/<topic>` and `hooks/<file>` in `apps/admin` and `apps/web` become `utils` and `hooks`; the
indexes of the products get what they lack. A direct import stays where the index would close a
circle, which `import/no-cycle` refuses:

- the columns of a table and the fields of a form live in `utils` and draw components, so the
  components inside them can not import the index that exports them: categories, products, checkout;
- `validation` of the products, which the fields of the form import;
- `shared/apollo/server` of the storefront: its two functions run on the server only and are not in
  the common index on purpose.

`ai/rules/code-style.md` gets this exception.

## Check

`pnpm audit --prod --audit-level high`, `pnpm verify`, integration and browser tests: Nest gets
another `ws`, and the moved imports are on pages that the browser tests walk through.
