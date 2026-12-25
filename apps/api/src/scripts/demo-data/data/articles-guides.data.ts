import type { ArticleSeed } from '../demo-data.types'

export const GUIDES: ArticleSeed[] = [
  {
    title: 'What is inside a sneaker',
    cover: 'curbside-suede-2',
    topic: 'ARTICLES',
    publishedAt: '2026-08-20T09:00:00.000Z',
    summary:
      'Upper, midsole, outsole: what each part does and why it matters when you choose.',
    paragraphs: [
      'A sneaker looks like one object, but it is built from layers that each have a job.',
      '![A low-top seen from the side](picture:0)',
      'The upper wraps the foot. Leather lasts and wipes clean, suede is soft and likes dry days, mesh lets air through.',
      'The midsole is the cushion between you and the ground. A thicker one softens landings, a thinner one lets you feel the floor.',
      'The outsole is the rubber that touches the street. Deeper patterns grip on loose ground, flat ones suit courts and boards.',
      '![The tread of a sole](picture:1)',
    ],
    pictures: [
      {
        picture: 'atlas-canvas-2',
        alt: 'A navy canvas low-top seen from the side',
      },
      { picture: 'quarry-high-3', alt: 'The tread of a speckled white sole' },
    ],
  },
  {
    title: 'Canvas, leather or knit',
    cover: 'anvil-low-4',
    topic: 'ARTICLES',
    publishedAt: '2026-09-18T09:00:00.000Z',
    summary:
      'Three common materials compared by weight, weather and how long they last.',
    paragraphs: [
      'No material wins at everything. The right one depends on where the shoes will spend their days.',
      '| Material | Weight | Rain | Care |\n| --- | --- | --- | --- |\n| Canvas | Light | Soaks through | Washes by hand |\n| Leather | Medium | Holds up | Wipe and condition |\n| Knit | Lightest | Soaks through | Gentle brush |',
      'For a dry summer, canvas is hard to beat. For a city with puddles, leather earns its price. For running, knit and mesh keep the foot cool.',
    ],
  },
  {
    title: 'A short history of the high-top',
    cover: 'quarry-high-4',
    topic: 'ARTICLES',
    publishedAt: '2026-10-22T09:00:00.000Z',
    summary:
      'How a shoe made to protect ankles on the court found its way onto every street.',
    paragraphs: [
      'The first high-tops had one purpose: to give players something around the ankle while they jumped and turned.',
      'Canvas came first, leather followed, and soles grew thicker as the game grew faster.',
      'Then people kept wearing them after the match. They looked good with rolled jeans, and they still do.',
    ],
  },
  {
    title: 'How we read a size chart',
    cover: 'cobble-street-2',
    topic: 'ARTICLES',
    publishedAt: '2026-11-12T09:00:00.000Z',
    summary:
      'Measure your foot at home once and ordering online gets much easier. The method fits in a few lines.',
    paragraphs: [
      'Stand on a sheet of paper in the socks you usually wear and mark the longest toe and the back of the heel.',
      'Measure the distance, then repeat for the other foot. Most people have one a little longer; go by that one.',
      'For those who like to keep notes, this is all the arithmetic there is:',
      '```\nshoe length = foot length + 1 cm of spare room\n```',
      'If you land between two sizes, take the larger one for running and the smaller one for leather that will stretch.',
    ],
  },
]
