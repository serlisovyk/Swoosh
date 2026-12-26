import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, expect, test } from '@playwright/test'

const PAGES = ['/', '/catalog', '/products/ember-runner']
const CONFIG_PATH = resolve(import.meta.dirname, 'lighthouserc.json')
const REPORT_PATH = resolve(import.meta.dirname, '../test-results/lighthouse')

test('keeps the thresholds of Lighthouse', async ({ baseURL }) => {
  await mkdir(REPORT_PATH, { recursive: true })

  const cli = fileURLToPath(import.meta.resolve('@lhci/cli/src/cli.js'))
  const urls = PAGES.map((page) => `--collect.url=${new URL(page, baseURL)}`)

  const lighthouse = spawn(
    process.execPath,
    [cli, 'autorun', `--config=${CONFIG_PATH}`, ...urls],
    {
      cwd: REPORT_PATH,
      env: { ...process.env, CHROME_PATH: chromium.executablePath() },
      stdio: 'inherit',
    },
  )

  await once(lighthouse, 'exit')

  expect(lighthouse.exitCode).toBe(0)
})
