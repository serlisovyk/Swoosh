# Photos on the form of a product (MY-1004)

Date: 2026-12-30 · Status: waits for the author

Part of stage 14 of the [admin panel](2026-12-27-admin-panel-design.md). It fills the place that
[the form](2026-12-30-product-form-design.md) left for photos and uses the API of
[photos](2026-12-23-product-photos-design.md) and [uploads](2026-12-23-uploads-design.md) as it is.
**[author]** marks a decision of the author, **[proposed]** a choice of this document.

## Intent

A pair without a photo does not sell, and the first photo is what the catalog shows. Today photos
come only from a script.

## Not doing

Cropping and editing, a photo per color, a library of files, photos before the draft exists.

## The block

Between "Details" and "Stock", one line per photo in the order of the shop:

- the picture, 96 pixels wide; the first one is marked "Main";
- "Description": what a person who does not see the picture reads. Required, up to 200 characters,
  empty for a new photo. **[proposed]** The name of the product put there by itself would give ten
  photos the same text and nobody would change it;
- "Make main", "Move up", "Move down", "Remove".

Above the lines: "3 of 10. JPEG, PNG or WebP up to 5 MB." and the button "Add photos". At ten the
button is off and says "A product has at most 10 photos."

On the page of a new product the block says "Create the draft first, then add photos here.", like
the stock.

## Adding

- Several files at once, by the button or dropped on the block. A file dropped past it does nothing:
  the browser would open it in place of the form.
- Each file is checked before it is sent, by the rules of `@swoosh/shared`. A refused one is named
  with its reason, "boots.gif: only JPEG, PNG and WebP are taken.", and the others go on.
- Files are sent at once, not at "Save": the person writes descriptions meanwhile. **[proposed]**

## States of a photo

| State       | What the line shows                                                          |
| ----------- | ---------------------------------------------------------------------------- |
| Sending     | the picture from the computer, "Sending"                                     |
| Sent        | the picture from the computer, "Save to add it to the product"               |
| Not sent    | the reason and "Try again"                                                   |
| Processing  | the picture from the computer, or a grey square after a reload; "Processing" |
| Ready       | the picture                                                                  |
| Not a photo | "This picture can not be processed. Remove it and add another file."         |

- "Processing" follows a save. The page asks for the product every 5 seconds until nothing is
  processed, for at most 2 minutes, and never touches what is being typed. **[proposed]**
- No percents: a file has at most 5 MB, and they would need another way of sending. **[proposed]**

## Order

Buttons, as in the list of categories: they work with a mouse, a keyboard and a finger. The focus
stays on the moved photo, and a screen reader hears its new place. **[proposed]**

- _Buttons only._ Picked. "Make main" does in one press what is moved most often.
- _Buttons and dragging, without a library._ Nicer with a mouse, but dragging of the browser does
  not work with a finger, so the buttons stay anyway.
- _A library for dragging._ Works everywhere, but is a new dependency for ten lines.

## Saving

Photos are saved by the buttons of the form, in the same request as the other fields.

- _One button._ Picked. "Publish" puts on sale the photos that the person sees.
- _"Save photos" of its own, like the stock._ The stock has one because it is a request of its own;
  here it would only be one more thing to forget.

Rules:

- A photo without a description, still being sent or not sent stops the save. The error stands at
  the photo and the focus goes there. "Wait until the photos are sent, then save."
- The list is sent only when it changed. For two people who edit one product it counts as one field,
  like the colors: "Save mine anyway" with changed photos replaces the whole list.
- "Publish without photos?" is asked when the list on the page holds no photo that can be shown. One
  that waits for its processing counts as a photo.
- Added, removed or moved photos and changed descriptions are unsaved work: leaving asks.

A file that nothing uses is removed after a day. When the form stayed open longer, the save is
refused, the new photos turn to "Not sent" with "This file waited too long.", and "Try again" sends
them once more: the page still has them. Everything typed stays.

## Who sees it

An administrator works with it. A guest sees the photos and descriptions; the buttons are off with
the reason of the page. A manager has no access to the page.

## Where it lives

`apps/admin/src/shared/photos`. It knows a list, a limit and a change of the list, nothing about
products: the editor of an article (MY-1012) takes it too. The API does not change.

## Tests

- Panel: several files with a wrong and a large one among them; a failed file sent again; each
  state; order by the keyboard with the focus; a missing description; saving while a file is sent;
  the tenth photo; a file that was removed after a day; a conflict; a guest.
- Browser: an administrator adds two photos, makes the second the main one, saves, and the
  storefront shows it first.
