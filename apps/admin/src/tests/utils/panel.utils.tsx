import { render } from '@testing-library/react'
import { createMemoryRouter, type RouteObject } from 'react-router'
import { App, createRoutes } from '@/app'
import { createApiClient } from '@/shared/apollo'
import { stubScroll } from './scroll.utils'

export function renderPanel(address: string, extraRoute?: RouteObject) {
  const client = createApiClient(
    'http://localhost:4100',
    () => void router.revalidate(),
  )
  const routes = createRoutes(client)

  if (extraRoute) routes[0]?.children?.push(extraRoute)

  const router = createMemoryRouter(routes, { initialEntries: [address] })

  stubScroll()

  render(<App client={client} router={router} />)

  return { client, router }
}
