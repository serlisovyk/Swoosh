import { Accordion, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { FooterLinks } from '../footer-links'
import styles from './footer-navigation.module.css'

export function FooterNavigation() {
  const columns = [
    {
      id: 'information',
      title: 'Information',
      links: [
        { label: 'About us', href: ROUTES.ABOUT },
        { label: 'Blog', href: ROUTES.BLOG },
        { label: 'Delivery', href: ROUTES.DELIVERY },
        { label: 'Payment', href: ROUTES.PAYMENT },
        { label: 'Contacts', href: ROUTES.CONTACTS },
      ],
    },
    {
      id: 'products',
      title: 'Products',
      links: [
        { label: 'Catalog', href: ROUTES.CATALOG },
        { label: "Men's", href: ROUTES.MEN },
        { label: "Women's", href: ROUTES.WOMEN },
        { label: "Kids'", href: ROUTES.KIDS },
        { label: 'Sale', href: ROUTES.SALE },
      ],
    },
    {
      id: 'store',
      title: 'Store',
      links: [
        { label: 'Account', href: ROUTES.ACCOUNT },
        { label: 'Favorites', href: ROUTES.FAVORITES },
        { label: 'Cart', href: ROUTES.CART },
      ],
    },
  ]

  const sections = columns.map(({ id, title, links }) => ({
    id,
    title,
    content: <FooterLinks links={links} />,
  }))

  return (
    <nav aria-label="Footer" className={styles.navigation}>
      <Accordion
        items={sections}
        variant="centered"
        className={styles.sections}
      />
      <div className={styles.columns}>
        {columns.map(({ id, title, links }) => (
          <div key={id}>
            <Heading level={2} className={styles.title}>
              {title}
            </Heading>
            <FooterLinks links={links} />
          </div>
        ))}
      </div>
    </nav>
  )
}
