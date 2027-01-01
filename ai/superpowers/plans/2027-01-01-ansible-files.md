# Plan: the playbook in small files (MY-1073)

There is no spec: the server stays the same, only the place of its scripts changes.

## Files

```text
deploy/
  scripts/
    deploy.sh, backup.sh   moved
    renew-certificate.sh   new, the command that stood in cron
  ansible/
    inventory.yml
    group_vars/all.yml     app_user, app_folder
    server.yml             two plays, each a list of files
    tasks/                 access, system, firewall, app, cron, ssh
```

- `import_tasks`, not roles: one server has nothing to reuse them for, and a role is a folder with
  its own `main.yml` for a few lines.
- The scripts are not inside `ansible/`: they run on the server, and GitHub and people call them
  too. Ansible only copies them.
- The task "Create the folder of the app" is not made general: it is used once, and the module
  `file` already takes the parameters. The two tasks that copy files become one with a list.
- `logger` stays in the line of cron. Inside the scripts it would hide from the log of GitHub why a
  copy before a deploy failed.
- SSH stays the last file: root is closed when everything else has worked.

## Comments

The rules allow none. The reasons that only a comment held go to the records about Ansible, the
deploy and the copies of the database.

## Order of work

1. `docs:` this plan.
2. `refactor:` the scripts move to `deploy/scripts`, with every path to them.
3. `refactor:` the renewal of the certificate becomes a script.
4. `refactor:` the playbook is split.
5. `refactor:` the comments go to the records.
6. `docs:` what is still wrong in the map and the README.

## Check

- `ansible-lint`, `bash -n` for the scripts, `pnpm verify`.
- A container with Ubuntu 24.04 and SSH, outside the repository: first the playbook of `main`, then
  the new one. Only the new scripts, the key of GitHub and the lines of cron may change; the next
  run says `changed=0`. A run on a clean container with `first_user=root` passes too.
- On the server, by the author: the playbook twice, `renew-certificate.sh` by hand, then the push.
  The old `deploy.sh` and `backup.sh` in `/opt/swoosh` are removed by hand once.
