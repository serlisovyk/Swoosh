# Home: the first screen and the advantages (MY-896)

The task and the author's decisions are in the tracker. Slides never move by themselves.

## Choices

- `Slider` gets one prop, `variant`: `line` (today, the default) or `round`. `round` puts two round
  arrows under the slides and turns the dashes into a column of dots that are buttons. A screen of
  its own on `useSlider` would repeat the list and its styles.
- The `h1` is a hidden shop name: the title of a slide is one of three, so the slides have `h2`.
- A link of a slide out of view stays focusable: the browser scrolls its slide into view.
- The pictures lie in `apps/web/public/hero/`, one per slide; replacing a file replaces a picture.

## Order

1. `packages/ui`: the icons of the advantages; the `round` variant with `goTo` in `useSlider`, its
   tests and a story. The present looks and stories stay.
2. `apps/web`: remove the temporary content of the home page and what only it used.
3. `features/home`: `HERO_SLIDES`, `HeroSlider`, `HeroSlide`, the pictures.
4. `features/home`: `ADVANTAGES`, `Advantages`.
5. `ai/map.md`.

## Tests

- `Slider`: the round arrows stand after the list, a dot moves to its slide and is marked, no
  violations.
- `HeroSlider`: every slide has its title and link, the first picture is loaded at once and the
  others later. `Advantages`: the three titles. `HomeScreen`: one `h1` and both blocks.

## Check

`pnpm verify`, `build-storybook`, and the page at 360, 390, 768 and 1920 by mouse and keyboard.
