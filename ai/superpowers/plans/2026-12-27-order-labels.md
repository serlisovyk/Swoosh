# Order labels in the shared package (MY-974)

The admin panel needs the words of the storefront, so they move to `@swoosh/shared`. No text
changes.

1. **Functions**, test first: `toAddressLine` to `utils/address-line/` and `formatDeliveryPrice`
   next to `formatPrice`. The order table takes the second one instead of its own "Free". The shared
   package takes the parts of an address as its own type, `AddressParts`.
2. **Labels** of the status, delivery method, payment method and payment state to
   `constants/order.constants.ts`: `as const` objects keyed by the values of the API. No derived
   type: nothing would read it.
3. The storefront keeps only the color of the badge, `ORDER_STATUS_VARIANTS`. The old files go, with
   no re-export.

**A new value of the API** stays a type error of the storefront with nothing added: the generated
type of a value is a union of strings, and reading `LABELS[value]` fails under `strict` when the
object has no such key. Each of the four objects is read that way. It is checked once by adding a
value to a copy of the generated type.

Check: `AGENTS.md`, browser tests; history, one order, checkout and cart read in the built shop
against `main`.
