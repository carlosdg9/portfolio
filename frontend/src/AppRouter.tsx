import { Suspense, lazy } from 'react'
import { Navigate, RouterProvider, createBrowserRouter, useLocation } from 'react-router'
import App from './App.tsx'

const CvPage = lazy(() => import('./cv/CvPage.tsx'))
const PulsePage = lazy(() => import('./pulse/PulsePage.tsx'))
const AdminApp = lazy(() => import('./admin/AdminApp.tsx'))

export function LegacyTechNewsRedirect() {
  const location = useLocation()
  return <Navigate to={`/tech-news${location.search}${location.hash}`} replace />
}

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
    path: '/tech-news',
    element: (
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <PulsePage />
      </Suspense>
    ),
  },
  { path: '/pulse', element: <LegacyTechNewsRedirect /> },
  { path: '/radar', element: <LegacyTechNewsRedirect /> },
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
