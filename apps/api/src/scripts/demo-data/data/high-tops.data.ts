import type { CategorySeed } from '../demo-data.types'

export const HIGH_TOPS: CategorySeed = {
  name: 'High-Tops',
  slug: 'high-tops',
  position: 3,
  products: [
    {
      name: 'Quarry High',
      shape: 'high',
      gender: 'MEN',
      price: 149,
      material: 'Synthetic leather',
      country: 'Portugal',
      releaseYear: 2026,
      isNew: true,
      description:
        'A tall pair built for cold pavements. The padded collar closes snugly around the ankle and the thick sole keeps your feet well away from the slush.',
      variants: [
        {
          color: 'brown',
          look: 'Dark brown high-top with a speckled white sole',
          views: ['angle', 'side', 'sole'],
        },
        {
          color: 'navy',
          look: 'Navy high-top with white laces and a speckled sole',
          views: ['angle', 'side', 'sole'],
        },
        {
          color: 'black',
          look: 'Black high-top with white laces and a speckled sole',
          views: ['angle', 'side', 'sole'],
        },
      ],
    },
    {
      name: 'Baseline Anchor',
      shape: 'high',
      gender: 'UNISEX',
      price: 109,
      material: 'Knit',
      releaseYear: 2023,
      description:
        'A sock-like knit upper with a striped collar on a low, flat sole. It pulls on without laces and hugs the ankle.',
      variants: [
        {
          color: 'blue',
          look: 'Blue knit slip-on mid-top with a red striped collar',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
    {
      name: 'Hoopwell High',
      shape: 'high',
      gender: 'UNISEX',
      price: 115,
      material: 'Knit',
      country: 'Indonesia',
      releaseYear: 2026,
      isNew: true,
      description:
        'A sock-like knit pair with a ribbed collar and a sectioned dark sole. It goes on in seconds and looks good under rolled jeans.',
      variants: [
        {
          color: 'white',
          look: 'White knit slip-on mid-top with a dark striped collar',
          views: ['angle', 'side', 'close'],
        },
      ],
    },
    {
      name: 'Fastbreak High',
      shape: 'high',
      gender: 'MEN',
      price: 135,
      material: 'Knit',
      country: 'Vietnam',
      releaseYear: 2025,
      description:
        'An earlier sock-like knit pair with a striped collar. We have replaced it with newer ones and sell it no more.',
      isWithdrawn: true,
      variants: [
        {
          color: 'black',
          look: 'Black knit slip-on mid-top with a red striped collar',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
    {
      name: 'Little Rebound',
      shape: 'high',
      gender: 'KIDS',
      price: 64,
      oldPrice: 75,
      material: 'Canvas',
      country: 'China',
      releaseYear: 2024,
      description:
        'A first high-top with the look of the grown-up ones. The canvas collar covers young ankles and the toe cap takes the knocks.',
      variants: [
        {
          color: 'black',
          look: 'Kids black canvas high-top with white laces',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Overtime High',
      shape: 'high',
      gender: 'KIDS',
      price: 179,
      material: 'Canvas',
      country: 'Vietnam',
      releaseYear: 2026,
      isNew: true,
      description:
        'A white canvas high-top for children, with a sturdy toe and plain cotton laces. Easy to like and easy to match.',
      variants: [
        {
          color: 'white',
          look: 'Kids white canvas high-top with a dark stripe on the sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
  ],
}
