import type { PendingReviewSeed, ProductReviewsSeed } from '../demo-data.types'

export const REVIEWS: ProductReviewsSeed[] = [
  {
    product: 'Harbor Low',
    reviews: [
      {
        rating: 5,
        text: 'Wore them to work all week and my feet had nothing to say about it. The upper creases nicely.',
        photoCount: 2,
      },
      {
        rating: 5,
        text: 'Second pair for me. The first lasted two winters of daily walking.',
      },
      {
        rating: 4,
        text: 'Good shoe, a bit stiff for the first three days. After that, no complaints.',
      },
      {
        rating: 5,
        text: 'The gum sole is warmer than on my screen, which I like more.',
        photoCount: 1,
      },
      {
        rating: 4,
        text: 'True to size. I wish the laces were a little longer.',
      },
      {
        rating: 3,
        text: 'Comfortable, but the sole picks up dirt fast and needs a brush.',
      },
      {
        rating: 5,
        text: 'Bought them for my partner, then ordered my own. We try not to wear them on the same day.',
      },
    ],
  },
  {
    product: 'Northwind Runner',
    reviews: [
      {
        rating: 5,
        text: 'Did my first ten kilometers in these without a single hot spot.',
        photoCount: 1,
      },
      {
        rating: 5,
        text: 'Light and soft. The knit really does breathe on a warm evening.',
      },
      {
        rating: 4,
        text: 'Very comfortable, though the toe box runs slightly narrow for me.',
      },
      {
        rating: 5,
        text: 'I run three times a week and use them for the easy days. They feel fresh after two months.',
      },
      {
        rating: 3,
        text: 'Fine on pavement, slippery on wet wooden boards.',
      },
    ],
  },
  {
    product: 'Orchard Deck',
    reviews: [
      {
        rating: 5,
        text: 'Great board feel for the price. I bought one pair and then came back for a second.',
        photoCount: 1,
      },
      {
        rating: 4,
        text: 'The canvas wore through at the toe after three months of skating, which is normal.',
      },
      {
        rating: 5,
        text: 'Black goes with everything, so choosing took me no time at all.',
      },
      {
        rating: 2,
        text: 'Too flat for me. I need more support under the arch.',
      },
    ],
  },
  {
    product: 'Fernway Long Run',
    reviews: [
      {
        rating: 5,
        text: 'Carried me through a half marathon. My knees were grateful.',
      },
      {
        rating: 5,
        text: 'Stable even when I get sloppy near the end of a long run.',
      },
      {
        rating: 4,
        text: 'Roomy and well cushioned. A little warm in midsummer.',
      },
    ],
  },
  {
    product: 'Forge Trainer',
    reviews: [
      {
        rating: 5,
        text: 'Light and comfortable, I wear them to the gym and straight home again.',
      },
      {
        rating: 4,
        text: 'Fine for a warm-up, not the pair I would run far in.',
      },
      {
        rating: 4,
        text: 'The sole is thin and flat, exactly as it looks.',
        photoCount: 1,
      },
    ],
  },
  {
    product: 'Cobble Street',
    reviews: [
      {
        rating: 4,
        text: 'Held up on rainy cobbles where my other sneakers skate around.',
      },
      {
        rating: 5,
        text: 'Looks smarter than a sneaker has any right to. Worth the sale price.',
      },
      {
        rating: 3,
        text: 'Nice leather, but the tongue slides to one side.',
      },
    ],
  },
  {
    product: 'Mini Ramp',
    reviews: [
      {
        rating: 5,
        text: 'My son has dragged these across every curb in town and they are still in one piece.',
        photoCount: 1,
      },
      {
        rating: 5,
        text: 'She can put them on by herself, which makes mornings easier.',
      },
      {
        rating: 4,
        text: 'Well made. Order one size up, children grow overnight.',
      },
    ],
  },
  {
    product: 'Meadow Pace',
    reviews: [
      {
        rating: 4,
        text: 'Soft and easy for park walks with the dog.',
      },
      { rating: 5, text: 'Fits my wide forefoot without squeezing.' },
    ],
  },
  {
    product: 'Quarry High',
    reviews: [
      {
        rating: 5,
        text: 'Warm ankles all through a cold week, and the dark brown looks rich.',
      },
      { rating: 4, text: 'Takes a while to lace, but stays put once tied.' },
      {
        rating: 5,
        text: 'My ankles stay warm and the sole grips well on wet pavement.',
        photoCount: 1,
      },
      {
        rating: 4,
        text: 'Solid build. Take half a size up if you wear thick socks.',
      },
      {
        rating: 4,
        text: 'Heavier than my old pair, but they feel much sturdier.',
      },
      {
        rating: 5,
        text: 'The navy looks sharp and has not faded after washing.',
      },
    ],
  },
  {
    product: 'Lantern Low',
    reviews: [
      {
        rating: 5,
        text: 'The pink sole is gorgeous and the lining is so soft.',
      },
      {
        rating: 4,
        text: 'Lovely, although all that white shows every splash.',
      },
    ],
  },
  {
    product: 'Skylark Tempo',
    reviews: [
      {
        rating: 5,
        text: 'Snappy under the foot. My interval times like them.',
      },
      { rating: 3, text: 'The fit is snug. Try them if your feet are slim.' },
    ],
  },
  {
    product: 'Kickplate Low',
    reviews: [
      { rating: 4, text: 'Stitching is holding after plenty of kickflips.' },
      { rating: 4, text: 'Tough canvas and a fair price.' },
    ],
  },
  {
    product: 'Linden Walk',
    reviews: [
      { rating: 4, text: 'Calm color, comfy sole. A nice shoe for travel.' },
    ],
  },
  {
    product: 'Ladder Drill',
    reviews: [
      {
        rating: 5,
        text: 'On in a second and easy to move in, good for my gym class.',
      },
    ],
  },
  {
    product: 'Ember Stride',
    reviews: [
      {
        rating: 2,
        text: 'Plenty of padding, but the heel rubbed until I changed socks.',
      },
    ],
  },
]

export const PENDING_REVIEWS: PendingReviewSeed[] = [
  {
    product: 'Anvil Low',
    reviewer: 0,
    rating: 4,
    text: 'Exactly what a cheap gym shoe should be. Sizing is spot on.',
  },
  {
    product: 'Plank Low',
    reviewer: 1,
    rating: 5,
    text: 'No marks on the studio floor and my teacher approves.',
  },
]
