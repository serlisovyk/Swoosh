# Photos of reviews lie in a private bucket, read by signed links

Date: 2026-12-24 · Status: accepted

## Context

A photo of a buyer must not open for a stranger before the staff checked the review, and the
original may hold the place of the shot. Everything under `files/` of the bucket of the shop is
public, and Cloudflare R2 opens a bucket as a whole.

## Decision

A second bucket, `S3_PRIVATE_BUCKET`, holds every file of a buyer and the sizes made of it. Nothing
in it is public: the API signs a link that works for an hour, for who may see the review, the
published one included. The original is removed once the sizes are made.

Rejected:

- A private prefix in the public bucket: on R2 it would be public.
- Copying the sizes to public keys on publishing: a job, a state and races with the checks.
- Unguessable public keys: an address that got out works for good.

## Consequences

- A link that somebody saved works until it expires, also after the review is hidden.
- A link is new in every answer, so a browser does not cache the picture by its address, and a
  cached page must not live longer than the link.
- The sizes can not be made again: the original is gone.
