import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { StoreLayout } from '@/components/layout/StoreLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { HomePage } from '@/features/home/HomePage'
import { AboutPage, ContactPage, NotFoundPage } from '@/features/home/StaticPages'
import { ProductsPage } from '@/features/products/ProductsPage'
import { ProductDetailsPage } from '@/features/products/ProductDetailsPage'
import { BundlesPage } from '@/features/bundles/BundlesPage'
import { BundleDetailsPage } from '@/features/bundles/BundleDetailsPage'
import { OffersPage } from '@/features/offers/OffersPage'
import { CartPage } from '@/features/cart/CartPage'
import { CheckoutPage } from '@/features/checkout/CheckoutPage'
import { CheckoutCompletePage } from '@/features/checkout/CheckoutCompletePage'
import { LoginPage } from '@/features/dashboard/LoginPage'
import { OverviewPage } from '@/features/dashboard/OverviewPage'
import { ProductsAdminPage } from '@/features/dashboard/ProductsAdminPage'
import { ProductEditorPage } from '@/features/dashboard/ProductEditorPage'
import { CategoriesAdminPage } from '@/features/dashboard/CategoriesAdminPage'
import { BundlesAdminPage } from '@/features/dashboard/BundlesAdminPage'
import { OffersAdminPage } from '@/features/dashboard/OffersAdminPage'
import { OrdersAdminPage } from '@/features/dashboard/OrdersAdminPage'
import { SettingsAdminPage } from '@/features/dashboard/SettingsAdminPage'
import { ContentAdminPage } from '@/features/dashboard/ContentAdminPage'
import { AnalyticsAdminPage } from '@/features/dashboard/AnalyticsAdminPage'

const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/products', element: <ProductsPage /> },
      { path: '/products/:slug', element: <ProductDetailsPage /> },
      { path: '/bundles', element: <BundlesPage /> },
      { path: '/bundles/:slug', element: <BundleDetailsPage /> },
      { path: '/offers', element: <OffersPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/checkout/complete', element: <CheckoutCompletePage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/contact', element: <ContactPage /> },
    ],
  },
  { path: '/dashboard/login', element: <LoginPage /> },
  {
    path: '/dashboard',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'products', element: <ProductsAdminPage /> },
      { path: 'products/new', element: <ProductEditorPage /> },
      { path: 'products/:id', element: <ProductEditorPage /> },
      { path: 'categories', element: <CategoriesAdminPage /> },
      { path: 'bundles', element: <BundlesAdminPage /> },
      { path: 'offers', element: <OffersAdminPage /> },
      { path: 'orders', element: <OrdersAdminPage /> },
      { path: 'content', element: <ContentAdminPage /> },
      { path: 'analytics', element: <AnalyticsAdminPage /> },
      { path: 'settings', element: <SettingsAdminPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
