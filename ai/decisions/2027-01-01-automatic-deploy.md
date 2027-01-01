# A push of `main` deploys the API

Date: 2027-01-01 · Status: accepted

## Context

Vercel publishes the storefront and the panel after every push of `main`, and the API was updated by
hand. It fell behind them on the first day, and a step such as a migration is easy to forget.

## Decision

After the green checks of `main` GitHub Actions builds the image, keeps it in GitHub Packages under
the number of the commit and calls `deploy/scripts/deploy.sh` on the server over SSH. An error
leaves the earlier version running.

- Every push is deployed, one that changes only documents too. A list of folders to skip could miss
  one, and then an old API stays with nobody told.
- The running image is always called `swoosh-api`. A tag in the settings would be brought back by
  the playbook.
- The image is public, as the code is, so the server needs no token of GitHub.
- The key of GitHub can only run the script, which takes nothing but the number of a commit.

Rejected:

- The image sent over SSH, as by hand before: no earlier versions to go back to.
- A program on the server that looks for new images, such as Watchtower: it knows nothing about the
  migrations and the copy of the database.
- Two copies of the API for an update without a pause: twice the memory for a few seconds.

## Consequences

- A migration has to suit the earlier version too.
- The way back returns the code, not the database.
- Compose, nginx and the scripts reach the server only by the playbook.
- Vercel does not wait for the checks: for about ten minutes the site can be newer than the API.
