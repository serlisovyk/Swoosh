import type { CategorySeed } from '../demo-data.types'

export const SKATEBOARDING: CategorySeed = {
  name: 'Skateboarding',
  slug: 'skateboarding',
  position: 4,
  products: [
    {
      name: 'Orchard Deck',
      shape: 'low',
      gender: 'UNISEX',
      price: 74,
      material: 'Canvas',
      country: 'Vietnam',
      releaseYear: 2025,
      isHit: true,
      description:
        'The shop favorite. A flat sole gives a close feel of the board, and the price lets you own two.',
      variants: [
        {
          color: 'black',
          look: 'Black canvas skate shoe with a white sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Kickplate Low',
      shape: 'low',
      gender: 'UNISEX',
      price: 82,
      oldPrice: 96,
      material: 'Canvas',
      country: 'China',
      releaseYear: 2023,
      description:
        'Simple canvas over a flat sole, with laces that are easy to replace. It will not last for ever, but it will put up a fight.',
      variants: [
        {
          color: 'navy',
          look: 'Navy canvas skate shoe with white laces',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Curbside Suede',
      shape: 'low',
      gender: 'UNISEX',
      price: 87,
      material: 'Suede',
      releaseYear: 2024,
      description:
        'A padded collar softens the hits from a board that flips the wrong way. Off the board it is simply a comfortable suede shoe.',
      variants: [
        {
          color: 'navy',
          look: 'Navy suede skate shoe with cream laces',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Railyard Low',
      shape: 'low',
      gender: 'UNISEX',
      price: 79,
      material: 'Canvas',
      country: 'Indonesia',
      releaseYear: 2022,
      isWithdrawn: true,
      description:
        'An early design with a thin canvas upper on a black sole. We have replaced it with sturdier pairs and sell it no more.',
      variants: [
        {
          color: 'black',
          look: 'All-black canvas skate shoe',
          views: ['angle', 'side', 'pair', 'front'],
        },
      ],
    },
    {
      name: 'Gritline',
      shape: 'low',
      gender: 'WOMEN',
      price: 77,
      material: 'Canvas',
      country: 'Vietnam',
      releaseYear: 2026,
      isNew: true,
      description:
        'A slim skate shoe in soft jersey with a sole that grips from the first push. The footbed absorbs more than its thickness suggests.',
      variants: [
        {
          color: 'grey',
          look: 'Light grey jersey skate shoe with a white sole',
          views: ['angle', 'side', 'pair', 'front'],
        },
      ],
    },
    {
      name: 'Bowl Rider Leather',
      shape: 'low',
      gender: 'MEN',
      price: 104,
      oldPrice: 130,
      material: 'Leather',
      country: 'China',
      releaseYear: 2024,
      description:
        'Grained leather takes the scrape of a returning board better than cloth. A padded collar keeps it bearable through a long day in the bowl.',
      variants: [
        {
          color: 'black',
          look: 'Black grained leather skate shoe with a white sole',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Ledge Canvas',
      shape: 'low',
      gender: 'UNISEX',
      price: 62,
      material: 'Canvas',
      country: 'China',
      description:
        'Our lightest skate pair and the cheapest way into the sport. Good for learning to stand, push and stop before anything gets serious.',
      variants: [
        {
          color: 'white',
          look: 'White canvas skate shoe',
          views: ['angle', 'side', 'pair', 'front'],
        },
      ],
    },
    {
      name: 'Mini Ramp',
      shape: 'low',
      gender: 'KIDS',
      price: 54,
      material: 'Canvas',
      releaseYear: 2026,
      isHit: true,
      description:
        'A scaled-down skate shoe with a wide strap and a toe made to be dragged. Parents tell us it outlasts the growth spurt, which is saying something.',
      variants: [
        {
          color: 'black',
          look: 'Kids black canvas sneaker with a strap and white stitching',
          views: ['angle', 'side', 'pair', 'front'],
        },
      ],
    },
  ],
}
