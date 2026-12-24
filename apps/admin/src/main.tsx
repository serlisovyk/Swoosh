import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import { App } from './app'
import './globals.css'

const container = document.getElementById('root')

if (!container) {
  throw new Error('The page has no #root element')
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
