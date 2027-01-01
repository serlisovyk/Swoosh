import { SITE_PAGE } from '@swoosh/shared'
import type { DemoData } from '../demo-data/demo-data.types'

export const TEST_SHOP: Omit<DemoData, 'readPicture'> = {
  categories: [
    {
      name: 'Running',
      slug: 'running',
      products: [
        {
          name: 'Meadow Runner',
          shape: 'runner',
          gender: 'UNISEX',
          price: 90,
          isNew: true,
          isHit: true,
          description: 'A light running shoe.',
          variants: [
            { color: 'grey', look: 'Grey running shoe', views: ['side'] },
          ],
        },
        {
          name: 'Ember Runner',
          shape: 'runner',
          gender: 'MEN',
          price: 120,
          oldPrice: 150,
          isNew: true,
          description: 'A cushioned running shoe.',
          variants: [
            { color: 'black', look: 'Black running shoe', views: ['side'] },
          ],
        },
      ],
    },
    {
      name: 'High-Tops',
      slug: 'high-tops',
      products: [
        {
          name: 'Cobalt High',
          shape: 'high',
          gender: 'MEN',
          price: 110,
          isHit: true,
          description: 'A high-top shoe.',
          variants: [
            { color: 'blue', look: 'Blue high-top shoe', views: ['side'] },
          ],
        },
      ],
    },
  ],
  articles: [
    {
      title: 'How we test the shop',
      cover: 'meadow-runner-1',
      topic: 'NEWS',
      publishedAt: '2026-01-10T09:00:00.000Z',
      summary: 'An article of the test shop.',
      paragraphs: ['The browser tests walk through this shop.'],
    },
    {
      title: 'Care in spring',
      cover: 'meadow-runner-1',
      topic: 'TIPS',
      publishedAt: null,
      summary: 'A draft that a test of the desktop publishes.',
      paragraphs: ['The browser tests publish this article.'],
    },
    {
      title: 'Care in winter',
      cover: 'meadow-runner-1',
      topic: 'REVIEWS',
      publishedAt: null,
      summary: 'A draft that a test of the phone publishes.',
      paragraphs: ['The browser tests publish this article.'],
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
  reviewers: [
    {
      email: 'test-reviewer@example.com',
      firstName: 'Ann',
      lastName: 'Doe',
      phone: '10000000003',
    },
  ],
  reviews: [],
  pendingReviews: [
    {
      product: 'Meadow Runner',
      reviewer: 0,
      rating: 5,
      text: 'Light on a long run.',
      photoCount: 1,
    },
    {
      product: 'Cobalt High',
      reviewer: 0,
      rating: 4,
      text: 'Holds the ankle well.',
      photoCount: 1,
    },
  ],
  customerCompletedProducts: [],
  customerOpenProducts: [],
  promoCode: { code: 'TEST10', percent: 10, isActive: true },
}

export const TEST_PAGE_TITLE = {
  page: SITE_PAGE.DELIVERY,
  title: 'Getting your pair',
  description: '',
}
