import { expect, test } from '@playwright/test'

const TITLE = 'Getting your pair | Swoosh Store'

test('has the title that the shop saved in the head of the HTML', async ({
  request,
}) => {
  const response = await request.get('/delivery')

  const html = await response.text()
  const head = html.slice(0, html.indexOf('</head>'))

  expect(head).toContain(`<title>${TITLE}</title>`)
  expect(head).toContain(`<meta property="og:title" content="${TITLE}"/>`)
})
