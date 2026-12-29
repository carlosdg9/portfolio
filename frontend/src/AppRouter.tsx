import { Suspense, lazy } from 'react'
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router'
import App from './App.tsx'

const CvPage = lazy(() => import('./cv/CvPage.tsx'))
const PulsePage = lazy(() => import('./pulse/PulsePage.tsx'))
const AdminApp = lazy(() => import('./admin/AdminApp.tsx'))

const router = createBrowserRouter([
  { path: '/', element: <App /> },
  {
    path: '/cv',
    element: (
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <CvPage />
      </Suspense>
    ),
  },
  {
    path: '/pulse',
    element: (
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <PulsePage />
      </Suspense>
    ),
  },
  { path: '/radar', element: <Navigate to="/pulse" replace /> },
  {
    path: '/admin',
    element: (
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <AdminApp />
      </Suspense>
    ),
  },
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}
