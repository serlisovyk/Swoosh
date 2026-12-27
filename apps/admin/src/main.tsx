import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import { App, createRoutes } from '@/app'
import { createApiClient } from '@/shared/apollo'
import { readEnv } from '@/shared/config'
import './globals.css'

const container = document.getElementById('root')

if (!container) {
  throw new Error('The page has no #root element')
}

const { apiUrl } = readEnv()

const client = createApiClient(apiUrl, () => void router.revalidate())
const router = createBrowserRouter(createRoutes(client))

createRoot(container).render(
  <StrictMode>
    <App client={client} router={router} />
  </StrictMode>,
)
