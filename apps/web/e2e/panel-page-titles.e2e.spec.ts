import { expect, test, type APIRequestContext } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'
import { API_URL } from './support/api.constants'

const QUERY = '{ pageTitles { page title } }'
const TITLE = 'Our story'
const NARROW_SCREEN = { width: 375, height: 812 }

test.beforeEach(({ context }) => comeFromOwnAddress(context))

async function readPageTitles(request: APIRequestContext): Promise<unknown> {
  const response = await request.post(`${API_URL}/graphql`, {
    data: { query: QUERY },
  })

  return response.json()
}

function withAboutTitle(title: string) {
  return {
    data: {
      pageTitles: expect.arrayContaining([{ page: 'ABOUT', title }]),
    },
  }
}

test('changes the title of a page and puts the default back', async ({
  page,
  request,
}, { project }) => {
  const isPhone = project.name === 'phone'

  if (isPhone) await page.setViewportSize(NARROW_SCREEN)

  await signInToPanel(page)
  await openPanelSection(page, 'Page titles', isPhone)

  const pages = page.getByRole('table', { name: 'Page titles' })

  await expect(pages.getByRole('link', { name: 'About us' })).toBeVisible()

  await expectNoViolations(page)

  await pages.getByRole('link', { name: 'About us' }).click()

  const title = page.getByRole('textbox', { name: 'Title' })
  const preview = page.getByRole('region', {
    name: 'How it may look in Google',
  })
  const save = page.getByRole('button', { name: 'Save' })

  await expect(title).toHaveAccessibleDescription(/Empty means: About us/)

  await title.fill(TITLE)

  await expect(preview).toContainText(`${TITLE} | Swoosh Store`)

  await save.click()

  await expect(page.getByText('Page saved').first()).toBeVisible()
  expect(await readPageTitles(request)).toMatchObject(withAboutTitle(TITLE))

  await expectNoViolations(page)

  await expect(page.locator('body')).toHaveJSProperty(
    'scrollWidth',
    page.viewportSize()?.width,
  )

  await page.getByRole('button', { name: 'Use the default' }).click()

  await expect(title).toBeFocused()
  await expect(title).toHaveValue('')
  await expect(preview).toContainText('About us | Swoosh Store')

  await save.click()

  await expect
    .poll(() => readPageTitles(request))
    .toMatchObject(withAboutTitle(''))
})
