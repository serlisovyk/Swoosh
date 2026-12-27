# Small fixes of the storefront (MY-971)

One commit for each point; a bug comes with a test that is red before the fix.

1. **A review that was not sent.** Since MY-966 the browser closes the window when its page is
   hidden, and the next opening starts an empty form. `BuyerReview` starts a new form only after the
   last one is finished: sent, discarded, refused as a second one, or closed without a change.
2. **"Home page" of the error screen** is a plain link. The router does not clear the error when the
   address stays the same, so on the home page its link did nothing.
3. **One message at the end of a session.** `showFailure` of `@/shared/apollo` shows the text of a
   refusal and leaves `UNAUTHORIZED` to the link of Apollo, which has already told about it.
4. **Sign-in without an answer about the buyer.** `GuestGuard` keeps the form, as before, and shows
   the message of the session with "Try again" above it.
5. **Filters of the desktop** are pressed over the height of their cell, not only on the line of
   their text.
6. **Small orange texts** take `--color-burnt-orange`, at least 4.5:1. The light background of 15
   places becomes one token, `--color-snow`, `#fafafa`: on the `#f9f9f9` of the design the text
   would have 4.47:1.
7. **Headers.** No `X-Powered-By`; `nosniff`, a referrer policy, no framing, no camera, microphone
   or location. A policy for scripts is left out: it needs a nonce, and the pages are static.
8. **The browser test of the title.** Next takes `<title>` away for a few milliseconds when the
   filters change. The title is checked by an assertion that waits, the rest by axe.
9. **Exports** that nobody imports go away. `retryAfter` stays: the admin panel plans to read it.

Not here: files that MY-922 and MY-923 change, except the color of `cart-summary`.

Check: `AGENTS.md`, browser tests, points 1, 2, 5 and 6 by hand in the built shop.
