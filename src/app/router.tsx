import { createBrowserRouter } from 'react-router'
import App from '@/App'
import ComparisonDetailPage from '@/pages/Comparison/ComparisonDetailPage'
import ComparisonEditPage from '@/pages/Comparison/ComparisonEditPage'
import ComparisonListPage from '@/pages/Comparison/ComparisonListPage'
import LoginPage from '@/pages/login/LoginPage'
import NotFoundPage from '@/pages/NotFoundPage'
import ProductComparisonPage from '@/pages/Comparison/ProductComparisonPage'
import RouteErrorPage from '@/pages/RouteErrorPage'
import SharedComparisonPage from '@/pages/Comparison/SharedComparisonPage'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    ErrorBoundary: RouteErrorPage,
  },
  {
    path: '/comparisons',
    Component: ComparisonListPage,
    ErrorBoundary: RouteErrorPage,
  },
  {
    path: '/comparisons/edit',
    Component: ComparisonEditPage,
    ErrorBoundary: RouteErrorPage,
  },
  {
    path: '/comparisons/:comparisonId',
    Component: ComparisonDetailPage,
    ErrorBoundary: RouteErrorPage,
  },
  {
    path: '/comparisons/:comparisonId/products',
    Component: ProductComparisonPage,
    ErrorBoundary: RouteErrorPage,
  },
  {
    path: '/share/:shareId',
    Component: SharedComparisonPage,
    ErrorBoundary: RouteErrorPage,
  },
  {
    path: '/login',
    Component: LoginPage,
    ErrorBoundary: RouteErrorPage,
  },
  {
    path: '*',
    Component: NotFoundPage,
  },
])
