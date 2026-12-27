import { createHmac, randomUUID } from 'node:crypto'
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http'
import { text } from 'node:stream/consumers'
import type { StandInSession } from './stripe-stand-in.types'

const ROUTE_PATTERN =
  /^\/(?:v1\/(refunds|checkout\/sessions)|pay)(?:\/(\w+))?(?:\/(expire|back))?$/
const PRICE_FIELD = 'line_items[0][price_data]'

const {
  STAND_IN_PORT = '',
  API_URL = '',
  STRIPE_WEBHOOK_SECRET = '',
} = process.env

const sessions = new Map<string, StandInSession>()

function createSession(form: URLSearchParams): StandInSession {
  const id = `cs_test_${randomUUID().replaceAll('-', '')}`
  const unitAmount = Number(form.get(`${PRICE_FIELD}[unit_amount]`))
  const quantity = Number(form.get('line_items[0][quantity]'))

  const session: StandInSession = {
    id,
    object: 'checkout.session',
    url: `http://localhost:${STAND_IN_PORT}/pay/${id}`,
    status: 'open',
    payment_status: 'unpaid',
    payment_intent: `pi_${id}`,
    amount_total: unitAmount * quantity,
    currency: form.get(`${PRICE_FIELD}[currency]`),
    success_url: form.get('success_url'),
    cancel_url: form.get('cancel_url'),
  }

  sessions.set(id, session)

  return session
}

async function pay(session: StandInSession): Promise<void> {
  session.status = 'complete'
  session.payment_status = 'paid'

  const payload = JSON.stringify({
    id: `evt_test_${randomUUID()}`,
    type: 'checkout.session.completed',
    data: { object: session },
  })

  const timestamp = Math.floor(Date.now() / 1000)
  const signature = createHmac('sha256', STRIPE_WEBHOOK_SECRET)
    .update(`${timestamp}.${payload}`)
    .digest('hex')

  const answer = await fetch(`${API_URL}/payments/stripe/webhook`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'stripe-signature': `t=${timestamp},v1=${signature}`,
    },
    body: payload,
  })

  if (!answer.ok) throw new Error(`The API answered ${answer.status}`)
}

function sendJson(response: ServerResponse, body: object): void {
  response.setHeader('content-type', 'application/json')
  response.end(JSON.stringify(body))
}

function sendPaymentPage(
  response: ServerResponse,
  { id, amount_total: amount }: StandInSession,
): void {
  response.setHeader('content-type', 'text/html; charset=utf-8')
  response.end(`<!doctype html>
<html lang="en">
  <title>Test payment</title>
  <h1>Test payment</h1>
  <p>Total: $${(amount / 100).toFixed(2)}</p>
  <form method="post" action="/pay/${id}"><button>Pay</button></form>
  <form method="post" action="/pay/${id}/back"><button>Go back</button></form>
</html>`)
}

function redirect(response: ServerResponse, location: string | null): void {
  response.writeHead(303, { location: location ?? '' })
  response.end()
}

async function handle(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const { pathname } = new URL(request.url ?? '', 'http://localhost')

  const [, resource, id = '', action] = ROUTE_PATTERN.exec(pathname) ?? []
  const session = sessions.get(id)
  const isPost = request.method === 'POST'

  if (resource === 'refunds') {
    sendJson(response, { object: 'list', data: [] })

    return
  }

  if (resource && isPost && !id) {
    const form = new URLSearchParams(await text(request))

    sendJson(response, createSession(form))

    return
  }

  if (!session) {
    response.writeHead(404)
    response.end()

    return
  }

  if (resource) {
    if (action === 'expire') session.status = 'expired'

    sendJson(response, session)

    return
  }

  if (!isPost) {
    sendPaymentPage(response, session)

    return
  }

  if (action === 'back') {
    redirect(response, session.cancel_url)

    return
  }

  await pay(session)

  redirect(response, session.success_url)
}

createServer((request, response) => {
  handle(request, response).catch((error: unknown) => {
    console.error(error)

    response.writeHead(500)
    response.end()
  })
}).listen(Number(STAND_IN_PORT))
