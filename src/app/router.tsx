import { createBrowserRouter } from 'react-router'
import App from '@/App'
import NotFoundPage from '@/pages/NotFoundPage'
import RouteErrorPage from '@/pages/RouteErrorPage'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    ErrorBoundary: RouteErrorPage,
  },
  {
    path: '*',
    Component: NotFoundPage,
  },
])
