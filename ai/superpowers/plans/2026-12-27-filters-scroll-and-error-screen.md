# Filters by mouse, scrolling after Back, the screen of a global error (MY-966)

Three bugs, one commit each, with a test that is red before the fix.

1. **Filters.** A press on the text of an option moves the focus to the nearest element that can
   take it. In a panel of `usePopover` that was `<main tabindex="-1">`, outside the panel, so
   `closeOnLeave` closed it before the click. The panel takes the focus itself: `tabIndex={-1}` on
   the three panels. Test: the browser test chooses a filter by its text. `check()` presses the box,
   which can take the focus, and did not see the bug.
2. **Scrolling.** After Back, Next keeps the page hidden and only cleans up its effects. `useModal`
   had no cleanup, so the dialog stayed open and locked the page. It now closes the dialog in the
   cleanup, and `onClose` tells the page, which shows it closed when a person returns. A `close`
   event that comes when the dialog is open again is ignored: in development React runs each effect
   twice. Test: a dialog in a hidden `Activity`.
3. **Global error.** `PageShell` needs the session and Apollo, which the screen does not have. They
   and the header may be what failed, so the screen stands alone, without the shell. Test: the page
   renders with its heading and its link home.

`ai/rules/react.md` gets the rule about the panel. Check: `AGENTS.md`, browser tests, and the three
cases by hand in the built shop.
