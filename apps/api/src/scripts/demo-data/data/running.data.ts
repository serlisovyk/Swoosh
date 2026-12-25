import type { CategorySeed } from '../demo-data.types'

export const RUNNING: CategorySeed = {
  name: 'Running',
  slug: 'running',
  position: 2,
  products: [
    {
      name: 'Northwind Runner',
      shape: 'runner',
      gender: 'UNISEX',
      price: 129,
      material: 'Knit',
      country: 'Vietnam',
      releaseYear: 2026,
      isNew: true,
      isHit: true,
      description:
        'A daily trainer with a breathable knit upper and a rounded sole that rolls you from heel to toe. Comfortable for five easy kilometers or fifteen.',
      variants: [
        {
          color: 'grey',
          look: 'Grey knit running shoe with a white sole',
          views: ['angle', 'side', 'pair'],
        },
        {
          color: 'charcoal',
          look: 'Charcoal knit running shoe with a white sole',
          views: ['angle', 'side', 'pair'],
        },
        {
          color: 'pink',
          look: 'Pink knit running shoe with a white sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Vector Trail',
      shape: 'runner',
      gender: 'MEN',
      price: 139,
      material: 'Mesh',
      country: 'China',
      releaseYear: 2025,
      description:
        'A plain black runner with a ridged midsole and a grippy sole. Black from laces to sole, it does not show the dirt you bring home.',
      variants: [
        {
          color: 'black',
          look: 'All-black mesh running shoe with a ridged sole',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Skylark Tempo',
      shape: 'runner',
      gender: 'WOMEN',
      price: 145,
      country: 'Vietnam',
      releaseYear: 2026,
      isNew: true,
      description:
        'The one to lace up for intervals. Satin panels wrap the midfoot and the springy white sole answers quickly when you pick up the pace.',
      variants: [
        {
          color: 'blue',
          look: 'Blue running shoe with satin panels and a white sole',
          views: ['angle', 'side', 'pair'],
        },
        {
          color: 'pink',
          look: 'Blush pink running shoe with satin panels and a white sole',
          views: ['angle', 'side', 'pair'],
          isSoldOut: true,
        },
        {
          color: 'black',
          look: 'Black running shoe with satin panels and a white sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Pebble Dash',
      shape: 'runner',
      gender: 'KIDS',
      price: 59,
      country: 'China',
      releaseYear: 2026,
      description:
        'A bouncy little runner for playgrounds and school sports. Two straps go on without help and the dark sole copes with sprint starts.',
      variants: [
        {
          color: 'grey',
          look: 'Kids grey running shoe with two straps',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Drift Mile',
      shape: 'runner',
      gender: 'MEN',
      price: 109,
      material: 'Knit',
      country: 'Vietnam',
      description:
        'A plain knit slip-on for easy days. It goes on in a second and does not cost a month of gym fees.',
      isSoldOut: true,
      variants: [
        {
          color: 'grey',
          look: 'Light grey knit slip-on runner with a white sole',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
    {
      name: 'Summit Loop',
      shape: 'runner',
      gender: 'UNISEX',
      price: 219,
      material: 'Knit',
      country: 'Portugal',
      releaseYear: 2026,
      isNew: true,
      description:
        'Our most expensive runner, with a sock-like knit upper and a grooved sole. It is as comfortable on a morning jog as on the walk to a cafe afterwards.',
      variants: [
        {
          color: 'black',
          look: 'Black knit slip-on runner with a cream sole',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
    {
      name: 'Fernway Long Run',
      shape: 'runner',
      gender: 'MEN',
      price: 165,
      material: 'Knit',
      country: 'Vietnam',
      releaseYear: 2025,
      isHit: true,
      description:
        'Made for the long weekend run, when legs tire and form slips. The soft knit and thick sole stay comfortable deep into the second hour.',
      variants: [
        {
          color: 'black',
          look: 'Black knit running shoe with a tan heel and cream sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Relay Knit',
      shape: 'runner',
      gender: 'UNISEX',
      price: 97,
      material: 'Knit',
      country: 'Vietnam',
      releaseYear: 2026,
      description:
        'A light knit runner for short, quick outings. Our photos of this pair are still on their way.',
      variants: [
        {
          color: 'grey',
          look: 'Grey knit running shoe',
          views: [],
        },
      ],
    },
  ],
}
