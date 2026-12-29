import { Heading } from '@swoosh/ui'

export function CollectedData() {
  return (
    <section>
      <Heading level={2}>What we keep about you</Heading>
      <ol>
        <li>
          Account: your email, your password only as a hash that cannot be
          turned back into it, your name and phone if you give them, when the
          account was made and when the email was confirmed.
        </li>
        <li>
          Address, if you save one: company, region, city, street, house and
          postal code.
        </li>
        <li>
          Cart and favorites: the pairs, sizes and quantities in your cart, the
          promo code on it and the products you marked as favorites.
        </li>
        <li>
          Orders, with an account or without one: your name, email, phone and
          comment, the delivery address or the chosen shop, the pairs, the
          prices, the promo code, how you pay and how far the order is, the
          reason of a cancellation, and a note the staff may add.
        </li>
        <li>
          Reviews: your rating, text, photos and the name of your account.
          Published reviews show your first name with the first letter of your
          last name. We make new copies of each photo without the details that a
          camera writes into it, such as the place, and remove the file you
          sent.
        </li>
        <li>
          Messages from the contact form: your name, email and the message, how
          far it is, and a note the staff may add.
        </li>
        <li>
          Custom order requests: your name, phone, email and message, if you
          write one, how far the request is, and a note the staff may add.
        </li>
        <li>Newsletter: your email address and when you left it.</li>
      </ol>
    </section>
  )
}
