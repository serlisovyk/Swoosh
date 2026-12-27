# A verify that does not fall from load

Task MY-1028. There is no spec: nobody gets new behavior.

## Measured

A computer with 28 threads. By default every Jest takes 27 workers, and six packages run their tests
at once, beside the builds. Uncached runs:

| Setting                   | `verify` | Node processes | Free commit, lowest | Tests of `web` alone |
| ------------------------- | -------- | -------------- | ------------------- | -------------------- |
| none                      | 70 s     | 113 to 125     | 2 GB                | 30 s                 |
| `maxWorkers: '50%'`       | 61 s     | 62             | 6.6 GB              | 16 s                 |
| `maxWorkers: '25%'`       | 84 s     | 34             | 3.2 GB              | 20 s                 |
| Turborepo, 3 tasks        | 77 s     | 82             | 4.2 GB              | unchanged            |
| `75%` for web, `50%` else | 65 s     | 62             | 5.5 GB              | 25 s                 |

One of the two runs without a setting failed on the 5 s limit of a test. On 4 processors, as CI has,
`pnpm test` took 64 and 68 s without a setting and 76 and 70 s with `'50%'` everywhere: the tests of
`web`, the longest, got 2 workers in place of 3. With the chosen mix it took 65 and 70 s.

## The way

Each Jest gets a share of the cores: `'75%'` in `apps/web`, `'50%'` in the other packages. On 4
processors `web` keeps its 3 workers, and the rest get 2 and leave more of the machine to it. A
limit of Turborepo tasks would also hold back the builds and `pnpm dev`, and leaves 27 workers to
each test run.

## Files

- `apps/{admin,api,web}/jest.config.ts`, `packages/{forms,shared,ui}/jest.config.ts`: one line each.
  Six lines, not a shared config package for one number.
- `ai/rules/testing.md`: why the line is there.

`pnpm test:integration` passes `--maxWorkers=1` on the command line, which still wins.

## Checked by

- Five uncached runs of `pnpm verify` in a row, all green.
- The time of the tests of `web` alone, and of `pnpm test` on 4 processors.
- `pnpm turbo run dev --dry`: the tasks of `dev` are unchanged.
