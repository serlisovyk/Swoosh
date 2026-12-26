import { SHOP_EMAIL } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'

export function YourChoices() {
  return (
    <section>
      <Heading level={2}>Your choices</Heading>
      <ol>
        <li>
          You can change your name, phone, address, email and password, and edit
          or delete your reviews.
        </li>
        <li>
          You can delete your account with your password. This removes the
          account, its address, cart, favorites, sessions and reviews with their
          photos.
        </li>
        <li>
          Orders stay after that, with the name and contacts written in them,
          but belong to no account. If you open an account with the same email
          again and confirm it, you see the orders you placed with that email
          without an account.
        </li>
        <li>
          Messages, requests and newsletter addresses are not removed with an
          account. To have them removed, or to see what we keep about you, write
          to <a href={`mailto:${SHOP_EMAIL}`}>{SHOP_EMAIL}</a>.
        </li>
      </ol>
    </section>
  )
}
