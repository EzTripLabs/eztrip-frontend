import { createRootRouteWithContext, createRoute, createRouter, Outlet, redirect } from '@tanstack/react-router'
import z from 'zod'
import { LoginPage } from '@/pages/auth/login/page'
import { RegisterPage } from '@/pages/auth/register/page'
import { CreateTripPage } from './pages/create-trip/page'
import { RouteErrorPage } from './pages/error/page'
import { EventPage } from './pages/event/page'
import { ExpenseFormPage } from './pages/expenses/expense-form/page'
import { ExpensesPage } from './pages/expenses/page'
import { RouteNotFoundPage } from './pages/not-found/page'
import { ParticipantsPage } from './pages/participants/page'
import { PackingPage } from './pages/private/packing-list/page'
import { TripNotFoundPage } from './pages/private/trip-not-found'
import { InvitationPage } from './pages/public/invitation/page'
import { TripPage } from './pages/trip/page'
import { TripsPage } from './pages/trips/page'
import { RootComponent } from './root-component'
import { logoutService, refreshService } from './services/auth'
import type { AuthStoreState } from './stores/auth-store'
import { browserStorage } from './stores/browser-storage'

export type RouterContext = {
  authState: AuthStoreState
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: () => <RootComponent />,
  errorComponent: () => <RouteErrorPage />,
  notFoundComponent: () => <RouteNotFoundPage />,
})

const publicRoute = createRoute({
  id: 'public',
  getParentRoute: () => rootRoute,
  beforeLoad: async ({ context, location }) => {
    const mustIgnoreRedirect = location.pathname.startsWith('/invitation')

    const itWasPreviouslyAuthenticated = browserStorage.get('logged-in') === 'true'

    if (itWasPreviouslyAuthenticated) {
      try {
        const response = await refreshService()

        if (response.accessToken) {
          await context.authState.authenticate(response.userSummary, response.accessToken)

          context.authState.isAuthenticated = true

          if (mustIgnoreRedirect) {
            return
          }

          return redirect({ to: '/trips' })
        }
      } catch {
        await logoutService()
      }
    }
  },
  component: () => <Outlet />,
})

const indexRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/',
  beforeLoad: () => redirect({ to: '/trips' }),
})

const registerRouteSearchSchema = z.object({
  redirectTo: z.string().optional().catch(''),
})

const registerRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/register',
  component: () => <RegisterPage />,
  validateSearch: registerRouteSearchSchema,
})

const signUpRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/sign-up',
  beforeLoad: () => redirect({ to: '/register' }),
})

const loginRouteSearchSchema = z.object({
  redirectTo: z.string().optional().catch(''),
})

const loginRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/login',
  component: () => <LoginPage />,
  validateSearch: loginRouteSearchSchema,
})

const signInRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/sign-in',
  beforeLoad: () => redirect({ to: '/login' }),
})

const invitationRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/invitation/$token',
  component: () => <InvitationPage />,
})

const privateRoute = createRoute({
  id: 'private',
  getParentRoute: () => rootRoute,
  beforeLoad: async ({ context }) => {
    if (context.authState.isAuthenticated) {
      return
    }

    const itWasPreviouslyAuthenticated = browserStorage.get('logged-in') === 'true'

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

const tripNotFoundRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/not-found',
  component: () => <TripNotFoundPage />,
})

const participantsRouteSearchSchema = z.object({
  showAccessRequests: z.boolean().optional().catch(false),
})

const participantsRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/participants',
  component: () => <ParticipantsPage />,
  validateSearch: participantsRouteSearchSchema,
})

const eventRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/events',
  component: () => <EventPage />,
})

const expensesRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/expenses',
  component: () => <ExpensesPage />,
})

const addExpenseRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/expenses/add',
  component: () => <ExpenseFormPage />,
})

const editExpenseRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/expenses/$expenseId/edit',
  component: () => <ExpenseFormPage />,
})

const packingListRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/packing-list',
  component: () => <PackingPage />,
})

const routeTree = rootRoute.addChildren([
  publicRoute.addChildren([indexRoute, registerRoute, signUpRoute, loginRoute, signInRoute, invitationRoute]),
  privateRoute.addChildren([
    tripsRoute.addChildren([
      tripsIndexRoute,
      createTripRoute,
      tripRoute,
      participantsRoute,
      eventRoute,
      expensesRoute,
      addExpenseRoute,
      editExpenseRoute,
      tripNotFoundRoute,
      packingListRoute,
    ]),
  ]),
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
