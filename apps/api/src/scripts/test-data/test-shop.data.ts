import { SITE_PAGE } from '@swoosh/shared'
import type { TestShop } from './test-data.types'

export const TEST_SHOP: TestShop = {
  categories: [
    {
      name: 'Running',
      slug: 'running',
      products: [
        {
          name: 'Meadow Runner',
          slug: 'meadow-runner',
          gender: 'UNISEX',
          price: 9_000,
          isNew: true,
          isHit: true,
          description: 'A light running shoe.',
          color: { name: 'Grey', hex: '#8c8d90' },
          sizes: [
            { size: 37, stock: 1 },
            { size: 38, stock: 5 },
            { size: 39, stock: 12 },
            { size: 40, stock: 4 },
            { size: 41, stock: 8 },
            { size: 42, stock: 3 },
            { size: 43, stock: 7 },
            { size: 44, stock: 2 },
          ],
          photoAlt: 'Grey running shoe, side view',
        },
        {
          name: 'Ember Runner',
          slug: 'ember-runner',
          gender: 'MEN',
          price: 12_000,
          oldPrice: 15_000,
          isNew: true,
          isHit: false,
          description: 'A cushioned running shoe.',
          color: { name: 'Black', hex: '#232428' },
          sizes: [
            { size: 40, stock: 1 },
            { size: 41, stock: 5 },
            { size: 42, stock: 12 },
            { size: 43, stock: 4 },
            { size: 44, stock: 8 },
            { size: 45, stock: 3 },
          ],
          photoAlt: 'Black running shoe, side view',
        },
      ],
    },
    {
      name: 'High-Tops',
      slug: 'high-tops',
      products: [
        {
          name: 'Cobalt High',
          slug: 'cobalt-high',
          gender: 'MEN',
          price: 11_000,
          isNew: false,
          isHit: true,
          description: 'A high-top shoe.',
          color: { name: 'Blue', hex: '#3f78c4' },
          sizes: [
            { size: 41, stock: 1 },
            { size: 42, stock: 5 },
            { size: 43, stock: 12 },
            { size: 44, stock: 4 },
            { size: 45, stock: 8 },
          ],
          photoAlt: 'Blue high-top shoe, side view',
        },
      ],
    },
  ],
  articles: [
    {
      title: 'How we test the shop',
      slug: 'how-we-test-the-shop',
      coverAlt: 'Grey running shoe, side view',
      topic: 'NEWS',
      publishedAt: '2026-01-10T09:00:00.000Z',
      summary: 'An article of the test shop.',
      text: 'The browser tests walk through this shop.',
    },
    {
      title: 'Care in spring',
      slug: 'care-in-spring',
      coverAlt: 'Grey running shoe, side view',
      topic: 'TIPS',
      publishedAt: null,
      summary: 'A draft that a test of the desktop publishes.',
      text: 'The browser tests publish this article.',
    },
    {
      title: 'Care in winter',
      slug: 'care-in-winter',
      coverAlt: 'Grey running shoe, side view',
      topic: 'REVIEWS',
      publishedAt: null,
      summary: 'A draft that a test of the phone publishes.',
      text: 'The browser tests publish this article.',
    },
  ],
  admin: {
    email: 'test-admin@example.com',
    firstName: 'John',
    lastName: 'Doe',
    phone: '10000000001',
  },
  managers: [
    {
      email: 'test-manager-desktop@example.com',
      firstName: 'Mary',
      lastName: 'Major',
      phone: '20000000001',
    },
    {
      email: 'test-manager-phone@example.com',
      firstName: 'John',
      lastName: 'Roe',
      phone: '20000000002',
    },
  ],
  customer: {
    email: 'test-customer@example.com',
    firstName: 'Jane',
    lastName: 'Doe',
    phone: '10000000002',
  },
  reviewer: {
    email: 'test-reviewer@example.com',
    firstName: 'Ann',
    lastName: 'Doe',
    phone: '10000000003',
  },
  reviews: [
    {
      productSlug: 'meadow-runner',
      rating: 5,
      text: 'Light on a long run.',
    },
    {
      productSlug: 'cobalt-high',
      rating: 4,
      text: 'Holds the ankle well.',
    },
  ],
  promoCode: {
    code: 'TEST10',
    percent: 10,
    amount: null,
    minimumSum: null,
    maxUses: null,
    expiresAt: null,
    isActive: true,
  },
}

export const TEST_PAGE_TITLE = {
  page: SITE_PAGE.DELIVERY,
  title: 'Getting your pair',
  description: '',
}
