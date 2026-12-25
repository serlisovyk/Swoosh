import type { CategorySeed } from '../demo-data.types'

export const LIFESTYLE: CategorySeed = {
  name: 'Lifestyle',
  slug: 'lifestyle',
  position: 1,
  products: [
    {
      name: 'Harbor Low',
      shape: 'low',
      gender: 'UNISEX',
      price: 89,
      material: 'Synthetic leather',
      country: 'Portugal',
      releaseYear: 2025,
      isHit: true,
      description:
        'A clean white low-top with a padded collar and a warm gum sole. It goes with jeans on Monday and with chinos on Friday, and the smooth upper wipes clean after rain.',
      variants: [
        {
          color: 'white',
          look: 'White low-top with a gum rubber sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Lantern Low',
      shape: 'low',
      gender: 'WOMEN',
      price: 69,
      oldPrice: 85,
      material: 'Synthetic leather',
      country: 'Vietnam',
      releaseYear: 2024,
      description:
        'A smooth white upper over a soft pink sole, with a matching tab at the heel. The lining is padded, so the pair feels broken in from the first walk.',
      variants: [
        {
          color: 'white',
          look: 'White low-top with a pink sole and heel tab',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
    {
      name: 'Cobble Street',
      shape: 'low',
      gender: 'MEN',
      price: 95,
      oldPrice: 119,
      material: 'Leather',
      country: 'Indonesia',
      isHit: true,
      description:
        'A sturdy everyday shoe in grained white leather with a stitched rubber cupsole that holds on wet stone. The tan lining softens with wear.',
      variants: [
        {
          color: 'white',
          look: 'White grained leather low-top with cream laces',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Atlas Canvas',
      shape: 'low',
      gender: 'UNISEX',
      price: 72,
      material: 'Canvas',
      country: 'China',
      releaseYear: 2022,
      description:
        'The navy canvas lace-up that asks for nothing: tie it, wear it, leave it in the hall. A reinforced heel keeps the shape after a whole summer.',
      variants: [
        {
          color: 'navy',
          look: 'Navy canvas lace-up with white laces and sole',
          views: ['angle', 'side', 'pair'],
        },
        {
          color: 'mauve',
          look: 'Mauve grey canvas lace-up with white laces and sole',
          views: ['angle', 'side', 'pair'],
        },
        {
          color: 'beige',
          look: 'Sand canvas lace-up with white laces and sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Linden Walk',
      shape: 'low',
      gender: 'WOMEN',
      price: 79,
      material: 'Canvas',
      releaseYear: 2023,
      description:
        'Canvas on a tall cushioned sole, made for long afternoons on foot. It gives a little height without any weight to carry around.',
      variants: [
        {
          color: 'navy',
          look: 'Navy canvas platform sneaker with a white sole',
          views: ['angle', 'side', 'pair', 'back'],
        },
        {
          color: 'white',
          look: 'All-white canvas platform sneaker',
          views: ['angle', 'side', 'pair'],
        },
        {
          color: 'beige',
          look: 'Beige canvas platform sneaker with a white sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Porter High',
      shape: 'high',
      gender: 'UNISEX',
      price: 129,
      material: 'Synthetic leather',
      country: 'Portugal',
      releaseYear: 2021,
      description:
        'A clean mid-top that pulls on in a second, with elastic at the sides and a loop at the heel. The padded collar and thick sole suit cold pavements.',
      variants: [
        {
          color: 'brown',
          look: 'Chestnut brown slip-on mid-top with elastic side panels',
          views: ['angle', 'side', 'pair'],
        },
        {
          color: 'grey',
          look: 'Grey slip-on mid-top with elastic side panels',
          views: ['angle', 'side', 'pair'],
        },
        {
          color: 'darkNavy',
          look: 'Dark navy slip-on mid-top with a black sole',
          views: ['angle', 'side', 'pair'],
        },
      ],
    },
    {
      name: 'Marlow Suede',
      shape: 'low',
      gender: 'WOMEN',
      price: 99,
      material: 'Suede',
      releaseYear: 2025,
      isSoldOut: true,
      description:
        'Soft grey suede over a pale sole, the pair people stop to ask about. Treat it with a protector spray before its first wet day.',
      variants: [
        {
          color: 'grey',
          look: 'Grey suede low-top with cream laces',
          views: ['angle', 'side', 'pair', 'back'],
        },
      ],
    },
    {
      name: 'Tidepool Junior',
      shape: 'low',
      gender: 'KIDS',
      price: 49,
      material: 'Canvas',
      country: 'China',
      releaseYear: 2025,
      description:
        'Washable navy canvas for small feet that find every puddle. A wide strap, stretchy lime laces and a soft lining make it quick to pull on.',
      variants: [
        {
          color: 'navy',
          look: 'Kids navy canvas sneaker with a strap and lime laces',
          views: ['angle', 'side', 'pair', 'front'],
        },
      ],
    },
    {
      name: 'Ember Stride',
      shape: 'runner',
      gender: 'MEN',
      price: 119,
      oldPrice: 159,
      material: 'Knit',
      releaseYear: 2023,
      description:
        'A marled knit sneaker with bold red laces and trim, at a friendlier price. A padded collar and a thick cupsole make it a kind choice for easy days.',
      variants: [
        {
          color: 'grey',
          look: 'Grey marled knit sneaker with red laces and trim',
          views: ['angle', 'side', 'pair', 'close'],
        },
      ],
    },
  ],
}
