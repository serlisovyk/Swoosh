import type { ApolloClient } from '@apollo/client'
import { Navigate, type RouteObject } from 'react-router'
import { Spinner } from '@swoosh/ui'
import { JournalPage } from '@/pages/journal-page'
import { NotFoundPage } from '@/pages/not-found-page'
import { OrderPage } from '@/pages/order-page'
import { OrdersPage } from '@/pages/orders-page'
import { SignInPage } from '@/pages/sign-in-page'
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
        { index: true, element: <Navigate to={ROUTES.ORDERS} replace /> },
        { path: ROUTES.ORDERS, element: <OrdersPage /> },
        { path: ROUTES.ORDER(':id'), element: <OrderPage /> },
        { path: ROUTES.JOURNAL, element: <JournalPage /> },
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
  ]
}
