# The server is rented at s-host, in the Netherlands

Date: 2026-12-30 · Status: accepted, not built (MY-949)

## Context

The API and its database live on [one rented server](2026-12-26-one-server.md). It was going to be a
CX23 of Hetzner, 2 cores and 4 GB, but none of the cheap servers there could be ordered, with no
date of their return. Until the API has a server the shop opens without products.

## Decision

The server is the plan VPSn-1 of [s-host](https://s-host.com.ua/vps): KVM, 2 cores, 2 GB of memory,
30 GB of SSD, an IPv4 address of its own, Ubuntu 24.04. It costs about five dollars and is paid by
the month.

It stands in the Netherlands. The other site of s-host, in Kyiv, could not be reached for four days
in September 2026.

Rejected:

- Waiting for Hetzner: nobody knows how long.
- Free hosts: they put the API to sleep or may take the server back.
- UkrLine: one core and a smaller disk for more money, and the country of the server is not named.
- Hosting Ukraine: one core for more money. It returns the money for 30 days and makes backups, but
  its reviews are weak.

## Consequences

- Nothing in `deploy/` depends on the host. A move is the Compose files, a copy of the database and
  one DNS record, so the choice is easy to take back.
- s-host makes no backups and does not answer for the data. The copies in R2 (MY-952) come before
  anything valuable.
- 2 GB is little for PostgreSQL and the API, which resizes pictures: the image of the host comes
  with 2 GB of swap. If that is not enough, VPSn-2 has 4 GB, and the move to it keeps the system.
- The data may be deleted five days after the balance runs out.
- No Terraform provider for s-host was found, so the server is ordered by hand and set up by
  [Ansible](2027-01-01-ansible.md).
