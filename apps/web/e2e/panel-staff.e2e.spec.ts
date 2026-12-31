import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('invites a manager and cancels the invitation', async ({ page }, {
  project,
  retry,
}) => {
  const email = `invited-${project.name}-${retry}@example.com`
  const name = `Invited ${project.name} ${retry}`

  await signInToPanel(page)
  await openPanelSection(page, 'Staff', project.name === 'phone')

  const staff = page.getByRole('table', { name: 'Staff' })

  await expect(staff.getByText('test-admin@example.com')).toBeVisible()

  await expectNoViolations(page)

  const invite = page.getByRole('button', { name: 'Invite a person' })

  await invite.click()

  const form = page.getByRole('dialog', { name: 'Invite a person' })

  await form.getByRole('textbox', { name: 'Name' }).fill(name)
  await form.getByRole('textbox', { name: 'Email' }).fill(email)

  await expectNoViolations(page)

  await form.getByRole('button', { name: 'Send invitation' }).click()

  const invitations = page.getByRole('table', { name: 'Invitations' })
  const row = invitations.getByRole('row').filter({ hasText: email })

  await expect(row).toContainText('Waiting until')
  await expect(invite).toBeFocused()

  await expectNoViolations(page)

  await page
    .getByRole('button', { name: `Cancel the invitation of ${name}` })
    .click()

  const question = page.getByRole('dialog', {
    name: `Cancel the invitation of ${name}?`,
  })

  await question.getByRole('button', { name: 'Cancel invitation' }).click()

  await expect(row).toBeHidden()
})

test('closes the open panel of a manager who lost the access', async ({
  page,
  browser,
}, { project }) => {
  const email = `test-manager-${project.name}@example.com`
  const name = project.name === 'phone' ? 'John Roe' : 'Mary Major'

  const managerContext = await browser.newContext()

  await comeFromOwnAddress(managerContext)

  const managerPage = await managerContext.newPage()

  await signInToPanel(managerPage, email)

  await expect(
    managerPage.getByRole('heading', { name: 'Orders' }),
  ).toBeVisible()

  await signInToPanel(page)
  await openPanelSection(page, 'Staff', project.name === 'phone')

  await page.getByRole('button', { name: `Change role of ${name}` }).click()

  const dialog = page.getByRole('dialog', {
    name: `Change the role of ${name}`,
  })

  await dialog.getByRole('radio', { name: 'No access' }).check()

  await expect(dialog).toContainText(
    `${name} loses access to the panel at once.`,
  )

  await expectNoViolations(page)

  await dialog.getByRole('button', { name: 'Change role' }).click()

  await expect(
    page.getByRole('table', { name: 'Staff' }).getByText(email),
  ).toBeHidden()

  await openPanelSection(managerPage, 'Leads', project.name === 'phone')

  await expect(
    managerPage.getByRole('heading', { name: 'No access' }),
  ).toBeVisible()

  await managerContext.close()
})
