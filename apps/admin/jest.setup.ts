process.env.VITE_API_URL = 'http://localhost:4100'
process.env.VITE_WEB_URL = 'http://localhost:3100'
process.env.VITE_TURNSTILE_SITE_KEY = 'test-site-key'

globalThis.fetch = () => Promise.reject(new Error('A test has no network'))
