# Toast (MY-880)

A short message over the page that says an action worked or failed. The design has no toast.

## Call

```ts
toast.success('Added to cart')
toast.error('Could not save the changes')
```

From event handlers and effects of any client component. One `<Toaster />` stands in the layout of
an app; putting it there is not part of this task.

## What a person sees

- A computer (768px and wider): bottom right, 20px from the edges, 360px wide. A phone: the bottom
  edge, full width.
- Newest at the bottom. At most three; the oldest leaves.
- A success leaves after 5 seconds, an error stays until it is closed. Each has a cross.
- Hover or focus on a message holds it; a hidden browser tab holds all. Afterwards the 5 seconds
  start again.
- The same type and text again replaces the old message: one copy, new timer, announced again.
- A long text wraps, also a word without spaces.
- A message fades in only without `prefers-reduced-motion`; it leaves at once.

## Look

Dark, chosen by the author from a sketch: `--color-light-black`, white text of 13px, square corners,
a 56px block with a white icon on the left, `--color-dark-orange` for success and `--color-dark-red`
for an error, a 44px cross in `--color-white-dimmed`.

A border of `--color-grey` keeps the message visible over an overlay, measured over a white page:
3.9 to 1 against the backdrop of `Dialog`, 2.0 to 1 against the lighter one of `Drawer`, and 3.7 to
1 against the card itself. The cross keeps the hover and the focus of `IconButton`: a black square
with a white cross, a white ring inside the black one.

## Over an open dialog

`showModal()` makes everything outside the dialog inert, a popover of the top layer included. Tried
on a bare page:

| Toaster                    | Mouse, keyboard, accessibility tree | Position in a drawer |
| -------------------------- | ----------------------------------- | -------------------- |
| outside, plain or popover  | none of them; a click closes it     | right                |
| inside the dialog, plain   | all                                 | moved off the screen |
| inside the dialog, popover | all                                 | right                |

So the toaster is rendered into the open dialog (into `body` when there is none) and is a
`popover="manual"`: a descendant is not inert, and the top layer ignores the `translate` of a
drawer. A click on it does not close a `closedby="any"` dialog.

Checked in headless Chrome 159 and Edge 159 (mouse, Tab, Enter, accessibility tree) and Firefox 150
(mouse, Tab; its driver can not press a button by key). Not checked: Safari, a screen reader, touch.

With several open dialogs the last one in the document takes the toaster.

## Screen reader and keyboard

- Live regions, `status` for successes and `alert` for errors, are there before the first message,
  both with `aria-atomic="false"`, so that only the new message is read. Focus does not move.
- One pair stays in `body` for good; a second pair is in the open dialog, where the first is inert.
  A dialog that closes therefore hands its messages to regions that already exist, without a delay.
  A message that is still shown then can be read again.
- The visible messages are a list in a region named "Notifications", without live roles.
- The crosses are reached with `Tab`: at the end of the page, or inside the open dialog.
- After a cross is pressed by keyboard the focus goes to the cross of a neighbour message; after the
  last one, back to where it was before it entered the messages. After a click it goes nowhere: a
  focused message would be held for no visible reason.

## Edges

- A call before the `Toaster` is mounted is kept and shown when it mounts.
- On the server the list is empty and nothing is rendered; `toast` is not called while rendering.
- Two `Toaster`s show every message twice. It is not guarded: an app has one.
- When the toaster moves between a dialog and the page, success timers start again.

## Out of scope

Texts of real messages, API errors, other types, actions inside a message, an exit animation, a
keyboard shortcut.
