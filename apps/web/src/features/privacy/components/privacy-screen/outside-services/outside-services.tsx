import { Heading } from '@swoosh/ui'

export function OutsideServices() {
  return (
    <section>
      <Heading level={2}>Services that receive data</Heading>
      <ol>
        <li>
          Stripe takes online payments on its own page. It receives your email,
          the order number and the sum. Your card details go to Stripe only and
          never reach the shop. Stripe works here in test mode, so no real money
          is taken.
        </li>
        <li>
          Resend delivers our letters, so it receives the address and the text
          of each letter.
        </li>
        <li>
          Cloudflare Turnstile checks that a person, not a program, is signing
          in, signing up or placing an order. It runs in your browser and
          receives technical data about it.
        </li>
        <li>
          Photos of reviews are kept in an online file storage. They are private
          there and open by links that work for one hour.
        </li>
      </ol>
    </section>
  )
}
