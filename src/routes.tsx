import { createRootRouteWithContext, createRoute, createRouter, Outlet, redirect } from '@tanstack/react-router'
import { LoginPage } from '@/pages/auth/login/page'
import { RegisterPage } from '@/pages/auth/register/page'
import { CreateTripPage } from './pages/create-trip/page'
import { TripPage } from './pages/trip/page'
import { TripsPage } from './pages/trips/page'
import { RootComponent } from './root-component'
import { logoutService, refreshService } from './services/auth'
import type { AuthStoreState } from './stores/auth-store'

export type RouterContext = {
  authState: AuthStoreState
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  errorComponent: () => <div>Erro inesperado!</div>,
  notFoundComponent: () => <div>Página não encontrada</div>,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => redirect({ to: '/trips' }),
})

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: () => <RegisterPage />,
})

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: () => <LoginPage />,
})

const privateRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'private',
  beforeLoad: async ({ context }) => {
    if (context.authState.isAuthenticated) {
      return
    }

    const itWasPreviouslyAuthenticated = localStorage.getItem('eztrip:logged-in') === 'true'

    if (itWasPreviouslyAuthenticated) {
      try {
        const response = await refreshService()

        if (response.accessToken) {
          await context.authState.authenticate(response.userSummary, response.accessToken)

          context.authState.isAuthenticated = true

          return
        }
      } catch {
        await logoutService()
      }
    }

    throw redirect({ to: '/login' })
  },
  component: () => <Outlet />,
})

const tripsRoute = createRoute({
  getParentRoute: () => privateRoute,
  path: '/trips',
})

const tripsIndexRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/',
  component: () => <TripsPage />,
})

const createTripRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/create',
  component: () => <CreateTripPage />,
})

const tripRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId',
  component: () => <TripPage />,
})

const participantsRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/participants',
  component: () => <div>participants page</div>,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  registerRoute,
  loginRoute,
  privateRoute.addChildren([tripsRoute.addChildren([tripsIndexRoute, createTripRoute, tripRoute, participantsRoute])]),
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
  context: {
    authState: {
      userSummary: undefined,
      accessToken: '',
      isAuthenticated: false,
      authenticate: async () => {},
      clearAuthState: async () => {},
      changeLanguageState: async () => {},
    },
  },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
