import type { ApolloClient } from '@apollo/client'
import { Navigate, type RouteObject } from 'react-router'
import { Spinner } from '@swoosh/ui'
import { LEAD_KIND } from '@/features/leads'
import { AcceptInvitationPage } from '@/pages/accept-invitation-page'
import { ArticlePage } from '@/pages/article-page'
import { BlogPage } from '@/pages/blog-page'
import { CategoriesPage } from '@/pages/categories-page'
import { CustomerPage } from '@/pages/customer-page'
import { CustomersPage } from '@/pages/customers-page'
import { HomePage } from '@/pages/home-page'
import { JournalPage } from '@/pages/journal-page'
import { LeadPage } from '@/pages/lead-page'
import { LeadsPage } from '@/pages/leads-page'
import { NewArticlePage } from '@/pages/new-article-page'
import { NewProductPage } from '@/pages/new-product-page'
import { NotFoundPage } from '@/pages/not-found-page'
import { OrderPage } from '@/pages/order-page'
import { OrdersPage } from '@/pages/orders-page'
import { PageTitlePage } from '@/pages/page-title-page'
import { PageTitlesPage } from '@/pages/page-titles-page'
import { ProductPage } from '@/pages/product-page'
import { ProductsPage } from '@/pages/products-page'
import { PromoCodesPage } from '@/pages/promo-codes-page'
import { ReviewsPage } from '@/pages/reviews-page'
import { ShopDetailsPage } from '@/pages/shop-details-page'
import { SignInPage } from '@/pages/sign-in-page'
import { StaffPage } from '@/pages/staff-page'
import { SubscribersPage } from '@/pages/subscribers-page'
import { ROUTES } from '@/shared/config'
import { loadSignIn, loadStaffAccess } from '@/shared/session'
import { ErrorScreen } from '../components/error-screen'
import { StaffGate } from '../components/staff-gate'

export function createRoutes(client: ApolloClient): RouteObject[] {
  return [
    {
      path: ROUTES.HOME,
      loader: ({ request }) => loadStaffAccess(client, request),
      element: <StaffGate />,
      errorElement: <ErrorScreen />,
      hydrateFallbackElement: <Spinner />,
      children: [
        { index: true, element: <HomePage /> },
        { path: ROUTES.ORDERS, element: <OrdersPage /> },
        { path: ROUTES.ORDER(':id'), element: <OrderPage /> },
        { path: ROUTES.CUSTOMERS, element: <CustomersPage /> },
        { path: ROUTES.CUSTOMER(':id'), element: <CustomerPage /> },
        { path: ROUTES.SUBSCRIBERS, element: <SubscribersPage /> },
        { path: ROUTES.PROMO_CODES, element: <PromoCodesPage /> },
        { path: ROUTES.REVIEWS, element: <ReviewsPage /> },
        { path: ROUTES.STAFF, element: <StaffPage /> },
        { path: ROUTES.JOURNAL, element: <JournalPage /> },
        { path: ROUTES.SHOP_DETAILS, element: <ShopDetailsPage /> },
        { path: ROUTES.PAGE_TITLES, element: <PageTitlesPage /> },
        { path: ROUTES.PAGE_TITLE(':word'), element: <PageTitlePage /> },
        { path: ROUTES.PRODUCTS, element: <ProductsPage /> },
        { path: ROUTES.NEW_PRODUCT, element: <NewProductPage /> },
        { path: ROUTES.PRODUCT(':id'), element: <ProductPage /> },
        { path: ROUTES.CATEGORIES, element: <CategoriesPage /> },
        { path: ROUTES.BLOG, element: <BlogPage /> },
        { path: ROUTES.NEW_ARTICLE, element: <NewArticlePage /> },
        { path: ROUTES.ARTICLE(':id'), element: <ArticlePage /> },
        {
          path: ROUTES.LEADS,
          element: <Navigate to={ROUTES.CUSTOM_ORDERS} replace />,
        },
        {
          path: ROUTES.CUSTOM_ORDERS,
          element: <LeadsPage kind={LEAD_KIND.CUSTOM_ORDER} />,
        },
        {
          path: ROUTES.CUSTOM_ORDER(':id'),
          element: <LeadPage kind={LEAD_KIND.CUSTOM_ORDER} />,
        },
        {
          path: ROUTES.MESSAGES,
          element: <LeadsPage kind={LEAD_KIND.MESSAGE} />,
        },
        {
          path: ROUTES.MESSAGE(':id'),
          element: <LeadPage kind={LEAD_KIND.MESSAGE} />,
        },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
    {
      path: ROUTES.SIGN_IN,
      loader: ({ request }) => loadSignIn(client, request),
      element: <SignInPage />,
      errorElement: <ErrorScreen />,
      hydrateFallbackElement: <Spinner />,
    },
    {
      path: ROUTES.ACCEPT_INVITATION,
      element: <AcceptInvitationPage />,
      errorElement: <ErrorScreen />,
    },
  ]
}
