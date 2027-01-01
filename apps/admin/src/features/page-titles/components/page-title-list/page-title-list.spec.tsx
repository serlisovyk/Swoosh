import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { SitePage, UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createPageTitle,
  createPageTitlesAnswer,
  createRefusal,
  findPageRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubPageTitlesApi,
} from '@/tests/utils'

function getCells(row: Awaited<ReturnType<typeof findPageRow>>) {
  return row.getAllByRole('cell').map((cell) => cell.textContent)
}

describe('PageTitleList', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('lists the eight pages with own, half own and default texts', async () => {
    const api = stubPageTitlesApi()

    api.list.mockReturnValue(
      createPageTitlesAnswer(
        createPageTitle(SitePage.ABOUT, 'Who we are', 'A shop of sneakers.'),
        createPageTitle(SitePage.DELIVERY, '', 'By courier or pickup.'),
      ),
    )

    renderPanel('/page-titles')
    const about = await findPageRow('About us')
    const delivery = await findPageRow('Delivery and payment')
    const home = await findPageRow('Home')

    expect(screen.getAllByRole('row')).toHaveLength(9)
    expect(getCells(about)).toEqual([
      'PageAbout us/about',
      'TitleWho we are',
      'StateChanged',
    ])
    expect(getCells(delivery)).toEqual([
      'PageDelivery and payment/delivery',
      'TitleDelivery and payment',
      'StateChanged',
    ])
    expect(getCells(home)).toEqual([
      'PageHome/',
      'TitleOriginal sneakers online',
      'StateDefault',
    ])
    expect(
      about.getByRole('link', { name: 'About us' }).getAttribute('href'),
    ).toBe('/page-titles/about')
    expect(home.getByRole('link', { name: 'Home' }).getAttribute('href')).toBe(
      '/page-titles/home',
    )
    expect(
      screen.getByText(
        'Changes show on the site within a few minutes. Google shows them later, after it visits the page again.',
      ),
    ).toBeDefined()
    expect(api.getOperationNames()).toEqual(['CurrentUser', 'PageTitles'])
  })

  test('says that it is loading', async () => {
    const api = stubPageTitlesApi()

    api.list.mockReturnValue(new Promise(() => {}))

    renderPanel('/page-titles')

    const table = await screen.findByRole('table', { name: 'Page titles' })

    expect(table.getAttribute('aria-busy')).toBe('true')
  })

  test('says that it failed and asks again', async () => {
    const api = stubPageTitlesApi()

    api.list.mockReturnValueOnce(createRefusal('INTERNAL'))

    renderPanel('/page-titles')

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await findPageRow('About us')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  test('shows a guest the list', async () => {
    stubPageTitlesApi(null)
    enterGuestView()

    renderPanel('/page-titles')

    expect(await findPageRow('Contacts')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Page titles' })).toBeDefined()
  })

  test('is for administrators only, and asks nothing for a manager', async () => {
    const api = stubPageTitlesApi(UserRole.MANAGER)

    renderPanel('/page-titles')

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Page titles' })).toBeNull()
    expect(api.getOperationNames()).toEqual(['CurrentUser'])
  })
})
