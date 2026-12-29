import { Heading } from '@swoosh/ui'

export function DataUse() {
  return (
    <section>
      <Heading level={2}>What we use it for</Heading>
      <ol>
        <li>
          To run your account and your cart, to take and deliver your orders and
          to answer your messages and requests.
        </li>
        <li>
          To send letters about your account and orders: welcome and email
          confirmation, password reset, change of email, the order, its status
          and its payment. A letter about an order has a link that opens the
          order without signing in, so do not pass it on.
        </li>
        <li>
          The staff of the shop see orders, reviews, messages, requests and
          accounts to do their work.
        </li>
        <li>
          Visitors of the admin panel see what was ordered and for how much,
          never who ordered it. They see when a message or a request was sent
          and how far it is, never who sent it.
        </li>
        <li>
          We do not sell your data, and there are no advertising or analytics
          tools on the site.
        </li>
      </ol>
    </section>
  )
}
