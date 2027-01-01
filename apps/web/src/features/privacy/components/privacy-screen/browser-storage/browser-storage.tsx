import { Heading } from '@swoosh/ui'

export function BrowserStorage() {
  return (
    <section>
      <Heading level={2}>Cookies and browser storage</Heading>
      <ol>
        <li>
          The shop sets only the cookies it needs to work. Scripts on the page
          cannot read them.
        </li>
        <li>
          The note that you closed the cookie notice stays in the local storage
          of your browser and is not sent to us.
        </li>
        <li>
          The favorites of a visitor without an account stay there too. After
          you sign in they are saved to your account and removed from the
          browser.
        </li>
      </ol>
      <table>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">What it is for</th>
            <th scope="col">How long it stays</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>swoosh_session</td>
            <td>Keeps you signed in</td>
            <td>30 days from signing in, or until you sign out</td>
          </tr>
          <tr>
            <td>swoosh_cart</td>
            <td>Finds the cart of a visitor without an account</td>
            <td>30 days after the last change of the cart</td>
          </tr>
          <tr>
            <td>favoriteProductIds</td>
            <td>Keeps your favorites while you have not signed in</td>
            <td>Until you sign in or clear the data of your browser</td>
          </tr>
          <tr>
            <td>cookie-notice-closed</td>
            <td>Remembers that you closed the cookie notice</td>
            <td>Until you clear the data of your browser</td>
          </tr>
          <tr>
            <td>swoosh.orderPageAddress</td>
            <td>Brings you back to your order after the payment page</td>
            <td>Until you close the tab</td>
          </tr>
          <tr>
            <td>swoosh.plannedPayment</td>
            <td>Starts the online payment of the order you have just placed</td>
            <td>Until the payment starts, or until you close the tab</td>
          </tr>
        </tbody>
      </table>
    </section>
  )
}
