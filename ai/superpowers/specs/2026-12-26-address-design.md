# The delivery address in the account (MY-905)

What a person sees on `/account/address`. The answers of the API are in
[the spec of the profile](2026-12-23-profile-design.md). The menu of the account gets the line "My
address" between "Edit profile" and "Change password".

## Looks

- **No address:** "No address yet", "Add address" and the label "Delivery address". An address with
  every field empty is no address.
- **Address:** the name of the person, the company, the street with the house, the city, the region,
  the postal code, the phone and the email; what is missing is left out. "Edit" and "Delete".
- **Form "Edit address":** company, region, city, street, postal code, house. "Save" and "Cancel".

## Behavior

- "Add address" and "Edit" open the form in place. Every field may be empty. Spaces at the ends are
  cut, an empty field clears the value, a value has up to 100 characters.
- A saved address closes the form, with a toast, and is shown at once. "Cancel" closes it and
  forgets what was typed.
- "Delete" clears every field at once, with a toast and without a confirmation.
- After the form opens or closes, and after a deletion, the focus is on the heading of the page.

## Errors

- A refused field has its message under it, any other refusal stands above "Save". A failed deletion
  is a toast and the address stays.
- While the address is read the content is a placeholder; a failed read says why, with "Try again".

## Differences from the design

- No first and last name in the form: the address of the API has none, the name is in the profile.
- No asterisks: every field is optional here.
- "Cancel" in the form, which the design lacks.
