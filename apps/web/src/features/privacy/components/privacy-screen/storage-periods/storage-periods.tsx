import { Heading } from '@swoosh/ui'

export function StoragePeriods() {
  return (
    <section>
      <Heading level={2}>How long we keep it</Heading>
      <ol>
        <li>
          A session lasts 30 days. A link to reset a password works for one
          hour, a link to confirm an email for three days. Expired sessions and
          links are removed every night.
        </li>
        <li>
          The cart of a visitor without an account is removed after 30 days
          without a change; the cart and favorites of an account stay until you
          empty them or delete the account. A photo that was uploaded and not
          used is removed after about a day.
        </li>
        <li>
          A letter waits in a queue on our server and is removed from it about a
          week after it was sent.
        </li>
        <li>
          Orders are kept as the record of a sale. Messages, custom order
          requests and newsletter addresses are kept until the staff delete
          them.
        </li>
        <li>
          Our server logs the path, result and time of each request, not your
          address on the network. To stop abuse it counts requests from one
          address in memory and does not save the count.
        </li>
      </ol>
    </section>
  )
}
