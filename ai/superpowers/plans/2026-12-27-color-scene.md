# The first screen where a color changes the scene (MY-973)

The author chose it from three mockups on 2026-12-27. It replaces the slider of the Figma design,
whose three slides showed one photo.

## What it is

- One runner in three colors: blue, pink and black. Three round swatches change the shoe and the
  background: `#b9d3ee`, `#eec6b3` and the orange of the shop.
- "Pick your color", one sentence and "Shop new in", which leads to `/catalog/new`.
- The background goes under the white header over the whole width. On a phone the shoe stands above
  the text.

## How

- `ColorScene` in `features/home`: a server component. The swatches are radio buttons, the look
  follows the chosen one through `:has(:checked)`, so it works before JavaScript and adds none.
- The three pictures lie in one cell. The first loads at once with a high priority, the others with
  a low one. They are decoration: the names of the colors are on the radio buttons.
- Motion only without `prefers-reduced-motion: reduce`.
- `HeroSlider` and the pictures of `public/hero/` go away. `Slider` of `@swoosh/ui` loses
  `variant="round"` with its dots, which nothing else used; `hasDashes` stays.
- The pictures are made of photos of Amazon Berkeley Objects, named in `apps/web/README.md`.
- A decision record, and a new `assets/demo.gif`.

## Check

`AGENTS.md`; browser tests, where each color is chosen and read by axe; by hand at 360, 480, 767,
768, 1280 and 1920, with a keyboard and with reduced motion.
