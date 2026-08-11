import React, { Suspense, lazy } from 'react'
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { ProtectedRoute, AdminRoute } from './guards'
import { AppLayout } from '@/components/layout/AppLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary'

// Lazy-load pages for code splitting
const Home            = lazy(() => import('@/pages/Home'))
const Catalog         = lazy(() => import('@/pages/Catalog'))
const ProductDetail   = lazy(() => import('@/pages/ProductDetail'))
const Cart            = lazy(() => import('@/pages/Cart'))
const Checkout        = lazy(() => import('@/pages/Checkout'))
const OrderConfirmation = lazy(() => import('@/pages/OrderConfirmation'))

// Static content pages
const About           = lazy(() => import('@/pages/About'))
const Sustainability  = lazy(() => import('@/pages/Sustainability'))
const Press           = lazy(() => import('@/pages/Press'))
const Careers         = lazy(() => import('@/pages/Careers'))
const Privacy         = lazy(() => import('@/pages/Privacy'))
const Terms           = lazy(() => import('@/pages/Terms'))
const Cookies         = lazy(() => import('@/pages/Cookies'))
const FAQ             = lazy(() => import('@/pages/FAQ'))
const Shipping        = lazy(() => import('@/pages/Shipping'))
const SizeGuidePage   = lazy(() => import('@/pages/SizeGuidePage'))
const Contact         = lazy(() => import('@/pages/Contact'))
const NotFound        = lazy(() => import('@/pages/NotFound'))

// Auth pages
const Login           = lazy(() => import('@/pages/auth/Login'))
const Register        = lazy(() => import('@/pages/auth/Register'))
const ForgotPassword  = lazy(() => import('@/pages/auth/ForgotPassword'))

// Account pages
const AccountProfile  = lazy(() => import('@/pages/account/Profile'))
const AccountAddresses = lazy(() => import('@/pages/account/Addresses'))
const AccountOrders   = lazy(() => import('@/pages/account/Orders'))
const AccountOrderDetail = lazy(() => import('@/pages/account/OrderDetail'))
const AccountWishlist = lazy(() => import('@/pages/account/Wishlist'))

// Admin pages
const AdminDashboard  = lazy(() => import('@/pages/admin/Dashboard'))
const AdminProducts   = lazy(() => import('@/pages/admin/Products'))
const AdminProductForm = lazy(() => import('@/pages/admin/ProductForm'))
const AdminCategories = lazy(() => import('@/pages/admin/Categories'))
const AdminOrders     = lazy(() => import('@/pages/admin/Orders'))
const AdminOrderDetail = lazy(() => import('@/pages/admin/OrderDetail'))
const AdminInventory  = lazy(() => import('@/pages/admin/Inventory'))
const AdminReviews    = lazy(() => import('@/pages/admin/Reviews'))
const AdminCustomers  = lazy(() => import('@/pages/admin/Customers'))
const AdminCustomerDetail = lazy(() => import('@/pages/admin/CustomerDetail'))

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-mist border-t-sand rounded-full animate-spin" />
  </div>
)

function SuspenseWrapper({ children, title }: { children: React.ReactNode; title?: string }) {
  useDocumentTitle(title)
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <SuspenseWrapper title="Home"><Home /></SuspenseWrapper> },
      { path: 'catalog', element: <SuspenseWrapper title="Catalog"><Catalog /></SuspenseWrapper> },
      { path: 'catalog/:category', element: <SuspenseWrapper title="Catalog"><Catalog /></SuspenseWrapper> },
      { path: 'products/:slug', element: <SuspenseWrapper><ProductDetail /></SuspenseWrapper> },
      { path: 'cart', element: <SuspenseWrapper title="Your Bag"><Cart /></SuspenseWrapper> },
      {
        path: 'checkout',
        element: (
          <ProtectedRoute>
            <SuspenseWrapper title="Checkout"><Checkout /></SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: 'order-confirmation/:orderId',
        element: (
          <ProtectedRoute>
            <SuspenseWrapper title="Order Confirmed"><OrderConfirmation /></SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      // Account
      {
        path: 'account',
        element: <ProtectedRoute><Outlet /></ProtectedRoute>,
        children: [
          { path: 'profile', element: <SuspenseWrapper title="My Profile"><AccountProfile /></SuspenseWrapper> },
          { path: 'addresses', element: <SuspenseWrapper title="Saved Addresses"><AccountAddresses /></SuspenseWrapper> },
          { path: 'orders', element: <SuspenseWrapper title="My Orders"><AccountOrders /></SuspenseWrapper> },
          { path: 'orders/:orderId', element: <SuspenseWrapper><AccountOrderDetail /></SuspenseWrapper> },
          { path: 'wishlist', element: <SuspenseWrapper title="Wishlist"><AccountWishlist /></SuspenseWrapper> },
        ],
      },
      // Static content pages
      { path: 'about', element: <SuspenseWrapper title="About"><About /></SuspenseWrapper> },
      { path: 'sustainability', element: <SuspenseWrapper title="Sustainability"><Sustainability /></SuspenseWrapper> },
      { path: 'press', element: <SuspenseWrapper title="Press"><Press /></SuspenseWrapper> },
      { path: 'careers', element: <SuspenseWrapper title="Careers"><Careers /></SuspenseWrapper> },
      { path: 'privacy', element: <SuspenseWrapper title="Privacy Policy"><Privacy /></SuspenseWrapper> },
      { path: 'terms', element: <SuspenseWrapper title="Terms of Service"><Terms /></SuspenseWrapper> },
      { path: 'cookies', element: <SuspenseWrapper title="Cookie Policy"><Cookies /></SuspenseWrapper> },
      { path: 'faq', element: <SuspenseWrapper title="FAQ"><FAQ /></SuspenseWrapper> },
      { path: 'shipping', element: <SuspenseWrapper title="Shipping & Returns"><Shipping /></SuspenseWrapper> },
      { path: 'size-guide', element: <SuspenseWrapper title="Size Guide"><SizeGuidePage /></SuspenseWrapper> },
      { path: 'contact', element: <SuspenseWrapper title="Contact Us"><Contact /></SuspenseWrapper> },
      { path: '*', element: <SuspenseWrapper title="Page Not Found"><NotFound /></SuspenseWrapper> },
    ],
  },
  // Auth (no AppLayout)
  { path: '/auth/login', element: <SuspenseWrapper title="Sign In"><Login /></SuspenseWrapper>, errorElement: <RouteErrorBoundary /> },
  { path: '/auth/register', element: <SuspenseWrapper title="Create Account"><Register /></SuspenseWrapper>, errorElement: <RouteErrorBoundary /> },
  { path: '/auth/forgot-password', element: <SuspenseWrapper title="Reset Password"><ForgotPassword /></SuspenseWrapper>, errorElement: <RouteErrorBoundary /> },
  // Admin (AdminLayout)
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <SuspenseWrapper title="Admin Dashboard"><AdminDashboard /></SuspenseWrapper> },
      { path: 'products', element: <SuspenseWrapper title="Admin · Products"><AdminProducts /></SuspenseWrapper> },
      { path: 'products/new', element: <SuspenseWrapper title="Admin · New Product"><AdminProductForm /></SuspenseWrapper> },
      { path: 'products/:id/edit', element: <SuspenseWrapper><AdminProductForm /></SuspenseWrapper> },
      { path: 'categories', element: <SuspenseWrapper title="Admin · Categories"><AdminCategories /></SuspenseWrapper> },
      { path: 'orders', element: <SuspenseWrapper title="Admin · Orders"><AdminOrders /></SuspenseWrapper> },
      { path: 'orders/:id', element: <SuspenseWrapper><AdminOrderDetail /></SuspenseWrapper> },
      { path: 'inventory', element: <SuspenseWrapper title="Admin · Inventory"><AdminInventory /></SuspenseWrapper> },
      { path: 'reviews', element: <SuspenseWrapper title="Admin · Reviews"><AdminReviews /></SuspenseWrapper> },
      { path: 'customers', element: <SuspenseWrapper title="Admin · Customers"><AdminCustomers /></SuspenseWrapper> },
      { path: 'customers/:id', element: <SuspenseWrapper><AdminCustomerDetail /></SuspenseWrapper> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
