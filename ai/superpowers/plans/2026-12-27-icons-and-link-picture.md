# Icons, the picture of a link, llms.txt and the size limit (MY-964)

The decisions of the author are in the task. No spec: nobody gets new behavior of a page.

## Choices

- **Icon:** the left letter of the logo, white on an orange tile with round corners. The whole logo
  is three times as wide as high and can not be read at 16 px; the tile is seen on a light and on a
  dark tab.
- **Files:** `icon.svg`, `favicon.ico` (16, 32 and 48 px) and `apple-icon.png` in `app/`, where Next
  finds them and writes their links itself. Those of the manifest, 192 and 512 px, lie in
  `public/icons/`: a manifest names them by address. The apple icon and the 512 px one have no round
  corners, the phone cuts them.
- **Manifest:** `app/manifest.ts`, `display: 'browser'`: the shop does not work offline and does not
  ask to be installed.
- **Link picture:** `public/link-preview.jpg`, 1200×630, drawn once from the logo and a photo of
  Amazon Berkeley Objects, as the pictures of the home page. Products and articles keep theirs.
- **llms.txt:** a file in `public/`, as in the author's other projects. Its addresses are written
  whole, since the file is served as it is.
- **Size limit:** `size-limit` with its file plugin, in `apps/web`. Two limits, all JavaScript and
  all CSS of `.next/static`, gzipped, about 5% above today: MY-922 lowers them with the bundle. It
  runs after the build, so it stands in `verify` and in CI after it.

Rejected: a picture made by `next/og` at build time, code and fonts for one fixed picture.

## Order

1. Icons, manifest and the color of the browser bar of the storefront; the icon of the admin panel.
2. The link picture.
3. `llms.txt`.
4. `size-limit`: the command, `verify`, CI, `AGENTS.md`.
5. README of the storefront and the map.

## Check

The checks of `AGENTS.md`, the browser tests by CI. On the built site: every address of the head and
of the manifest answers 200, the links of `llms.txt` open. The size check with a limit below the
size, to see it fail.
