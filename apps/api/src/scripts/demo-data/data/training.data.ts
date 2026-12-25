import type { CategorySeed } from '../demo-data.types'

export const TRAINING: CategorySeed = {
  name: 'Training',
  slug: 'training',
  position: 5,
  products: [
    {
      name: 'Forge Trainer',
      shape: 'runner',
      gender: 'MEN',
      price: 112,
      material: 'Knit',
      country: 'Vietnam',
      releaseYear: 2025,
      isHit: true,
      description:
        'A light lace-up in marled knit for the walk to the gym and an easy warm-up. The flat black sole sits close to the floor.',
      variants: [
        {
          color: 'grey',
          look: 'Grey marled lace-up trainer with a black sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Ironwood Low',
      shape: 'low',
      gender: 'UNISEX',
      price: 94,
      material: 'Synthetic leather',
      country: 'Portugal',
      releaseYear: 2023,
      description:
        'A smooth low-top in one soft color from laces to sole. Made for light days, and it still looks right on the way home.',
      variants: [
        {
          color: 'blue',
          look: 'All light blue low-top',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
    {
      name: 'Circuit Flex',
      shape: 'runner',
      gender: 'WOMEN',
      price: 98,
      oldPrice: 122,
      material: 'Knit',
      country: 'Indonesia',
      releaseYear: 2024,
      description:
        'Flexible at the forefoot for lunges and burpees, snug at the heel for skipping. The knit upper moves with the foot instead of pinching it.',
      variants: [
        {
          color: 'pink',
          look: 'Pink and grey knit trainer with a white sole',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Pulley Trainer',
      shape: 'runner',
      gender: 'UNISEX',
      price: 89,
      material: 'Synthetic leather',
      country: 'China',
      description:
        'A tidy everyday low-top that is happy on the way to the studio and back. A little cushion, and an upper that wipes clean.',
      variants: [
        {
          color: 'white',
          look: 'White low-top with a black side stripe and heel tab',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
    {
      name: 'Anvil Low',
      shape: 'low',
      gender: 'UNISEX',
      price: 39,
      oldPrice: 68,
      material: 'Canvas',
      releaseYear: 2022,
      description:
        'A bare-bones canvas lace-up on clearance. Thin and flat, which is all some gym days call for.',
      variants: [
        {
          color: 'beige',
          look: 'Oatmeal canvas lace-up with a white sole',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
    {
      name: 'Ladder Drill',
      shape: 'runner',
      gender: 'UNISEX',
      price: 105,
      material: 'Knit',
      country: 'Vietnam',
      releaseYear: 2026,
      description:
        'A light knit slip-on that is quick to get into and easy to move in. A good pair for a relaxed gym session.',
      variants: [
        {
          color: 'black',
          look: 'Black knit slip-on trainer with a white sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Plank Low',
      shape: 'low',
      gender: 'WOMEN',
      price: 76,
      oldPrice: 90,
      material: 'Felt',
      country: 'Indonesia',
      releaseYear: 2025,
      description:
        'A soft platform pair for studio classes and the walk there. The felt is warm and the pale sole leaves no marks on a wooden floor.',
      variants: [
        {
          color: 'grey',
          look: 'Grey felt platform sneaker with a pale sole',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Cadence Flex',
      shape: 'runner',
      gender: 'MEN',
      price: 118,
      country: 'Vietnam',
      releaseYear: 2026,
      description:
        'A flexible knit trainer with a bright lining and a light sole. Made for warm-ups, circuits and the treadmill.',
      material: 'Knit',
      variants: [
        {
          color: 'charcoal',
          look: 'Charcoal knit trainer with a lime lining and white sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Meadow Pace',
      shape: 'runner',
      gender: 'WOMEN',
      price: 99,
      oldPrice: 117,
      material: 'Knit',
      country: 'Indonesia',
      releaseYear: 2024,
      description:
        'A soft woven slip-on for dance warm-ups and walks in the park. It stretches over a wide forefoot and pulls on by the heel loop.',
      variants: [
        {
          color: 'black',
          look: 'Black and white woven slip-on with a two-tone sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Shadow Lace',
      shape: 'runner',
      gender: 'UNISEX',
      price: 85,
      country: 'China',
      releaseYear: 2025,
      description:
        'A quiet all-black knit trainer with a single loop of laces. Light enough to carry in a gym bag.',
      variants: [
        {
          color: 'black',
          look: 'All-black knit trainer',
          views: ['angle'],
        },
      ],
    },
  ],
}
