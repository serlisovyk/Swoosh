import { registerEnumType } from '@nestjs/graphql'
import { SITE_PAGE } from '@swoosh/shared'

registerEnumType(SITE_PAGE, {
  name: 'SitePage',
  description: 'A page of the site whose title and description can be changed',
  valuesMap: {
    HOME: { description: 'The home page, /' },
    CATALOG: { description: 'The first page of the whole catalog, /catalog' },
    BLOG: { description: 'The first page of the whole blog, /blog' },
    ABOUT: { description: '/about' },
    DELIVERY: { description: 'Delivery and payment, /delivery' },
    CONTACTS: { description: '/contacts' },
    CUSTOM_ORDER: { description: '/custom-order' },
    PRIVACY: { description: 'The privacy policy, /privacy' },
  },
})
