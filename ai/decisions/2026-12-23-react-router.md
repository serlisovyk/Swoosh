# React Router in the admin panel

Date: 2026-12-23 · Status: accepted, not built

## Context

The admin panel runs only in the browser and needs nested pages behind one check of access. The
storefront has the router of Next.

## Decision

React Router, with the routes described as an object in `createBrowserRouter`. Its framework mode is
not used. The task that adds it picks the version with the author.

Rejected:

- TanStack Router: typed parameters are its strength, but the author prefers React Router.
- Routes as JSX elements: an object is easier to read when a route has a `loader` and an error page.

## Consequences

- The `loader` of the root route guards every page inside (`2026-12-23-front-end-access.md`).
- Version 8 is published only as `react-router`; `react-router-dom` ends with version 7.
