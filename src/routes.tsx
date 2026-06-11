import { createRootRouteWithContext, createRoute, createRouter, Outlet, redirect } from '@tanstack/react-router'
import z from 'zod'
import i18n from '@/lib/i18n'
import { AuthCallbackPage } from '@/pages/auth/callback/page'
import { ForgotPasswordPage } from '@/pages/auth/forgot-password/page'
import { LoginPage } from '@/pages/auth/login/page'
import { RegisterPage } from '@/pages/auth/register/page'
import { ResetPasswordPage } from '@/pages/auth/reset-password/page'
import { VerifyEmailPage } from '@/pages/auth/verify-email/page'
import { RouteErrorPage } from '@/pages/error/page'
import { RouteNotFoundPage } from '@/pages/not-found/page'
import { CreateTripPage } from '@/pages/private/create-trip/page'
import { EventDetailPage } from '@/pages/private/event-details/page'
import { AddEventPage, EditEventPage } from '@/pages/private/event-form/page'
import { EventsPage } from '@/pages/private/events/page'
import { AddExpensePage, EditExpensePage } from '@/pages/private/expense-form/page'
import { ExpensesPage } from '@/pages/private/expenses/page'
import { PackingPage } from '@/pages/private/packing-list/page'
import { ParticipantPermissionsPage } from '@/pages/private/participant-permissions/page'
import { ParticipantsPage } from '@/pages/private/participants/page'
import { TripPage } from '@/pages/private/trip/page'
import { TripDetailsSettingsPage } from '@/pages/private/trip-details/page'
import { TripNotFoundPage } from '@/pages/private/trip-not-found'
import { TripPermissionsPage } from '@/pages/private/trip-permissions/page'
import { TripSettingsPage } from '@/pages/private/trip-settings/page'
import { TripsPage } from '@/pages/private/trips/page'
import { InvitationPage } from '@/pages/public/invitation/page'
import { InvitationEmailPage } from '@/pages/public/invitation-email/page'
import { LandingPage } from '@/pages/public/landing/page'
import { PrivacyPolicyPage } from '@/pages/public/privacy/page'
import { TermsOfServicePage } from '@/pages/public/terms/page'
import { PrivateLayout } from './components/layout/private-layout'
import { ProfilePage } from './pages/private/profile/page'
import { ProfileEditPage } from './pages/private/profile-edit/page'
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
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
      { title: 'EzTrip' },
    ],
  }),
})

const publicRoute = createRoute({
  id: 'public',
  getParentRoute: () => rootRoute,
  beforeLoad: async ({ context, location }) => {
    const mustIgnoreRedirect = ['/invitation'].some(path => location.pathname.startsWith(path))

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
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => <LandingPage />,
  head: () => {
    const isPt = i18n.language.startsWith('pt')
    return {
      meta: [
        { title: isPt ? 'EzTrip — Planeje viagens juntos' : 'EzTrip — Plan trips together' },
        {
          name: 'description',
          content: isPt
            ? 'EzTrip ajuda grupos a organizar viagens juntos: itinerário, despesas, listas de bagagem e mais. Planeje sua próxima viagem em grupo.'
            : 'EzTrip helps groups organize trips together: itinerary, expenses, packing lists, and more. Plan your next group trip.',
        },
      ],
    }
  },
})

const authFlowSearchSchema = z.object({
  redirectTo: z.string().optional().catch(''),
  email: z.string().optional().catch(''),
  token: z.string().optional().catch(''),
  error: z.string().optional().catch(''),
})

const registerRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/register',
  component: () => <RegisterPage />,
  validateSearch: authFlowSearchSchema,
})

const signUpRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/sign-up',
  beforeLoad: () => redirect({ to: '/register' }),
})

const loginRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/login',
  component: () => <LoginPage />,
  validateSearch: authFlowSearchSchema,
})

const authCallbackRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/auth/callback',
  component: () => <AuthCallbackPage />,
  validateSearch: authFlowSearchSchema.extend({
    error: z.string().optional().catch(''),
  }),
})

const signInRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/sign-in',
  beforeLoad: () => redirect({ to: '/login' }),
})

const forgotPasswordRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/forgot-password',
  component: () => <ForgotPasswordPage />,
  validateSearch: authFlowSearchSchema,
})

const verifyEmailRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/verify-email',
  component: () => <VerifyEmailPage />,
  validateSearch: authFlowSearchSchema,
})

const resetPasswordRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/reset-password',
  component: () => <ResetPasswordPage />,
  validateSearch: authFlowSearchSchema,
})

const privacyRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/privacy',
  component: () => <PrivacyPolicyPage />,
})

const termsRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/terms',
  component: () => <TermsOfServicePage />,
})

const invitationRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/invitation/$token',
  component: () => <InvitationPage />,
})

const invitationEmailRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/invitation/email/$token',
  component: () => <InvitationEmailPage />,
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
  component: () => <PrivateLayout />,
})

const profileRoute = createRoute({
  getParentRoute: () => privateRoute,
  path: '/profile',
  component: () => <ProfilePage />,
})

const profileEditRoute = createRoute({
  getParentRoute: () => privateRoute,
  path: '/profile/edit',
  component: () => <ProfileEditPage />,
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

const participantPermissionsRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/participants/$participantId/permissions',
  component: () => <ParticipantPermissionsPage />,
})

const eventsRouteSearchSchema = z.object({
  drawer: z.enum(['add', 'generate']).optional().catch(undefined),
})

const eventRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/events',
  component: () => <EventsPage />,
  validateSearch: eventsRouteSearchSchema,
})

const eventDetailRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/events/$eventId',
  component: () => <EventDetailPage />,
})

const addEventRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/events/add',
  component: () => <AddEventPage />,
})

const editEventRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/events/$eventId/edit',
  component: () => <EditEventPage />,
})

const expensesRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/expenses',
  component: () => <ExpensesPage />,
})

const expenseFormRouteSearchSchema = z.object({
  eventId: z.string().optional().catch(undefined),
})

const addExpenseRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/expenses/add',
  component: () => <AddExpensePage />,
  validateSearch: expenseFormRouteSearchSchema,
})

const editExpenseRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/expenses/$expenseId/edit',
  component: () => <EditExpensePage />,
})

const packingListRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/packing-list',
  component: () => <PackingPage />,
})

const tripSettingsRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/settings',
  component: () => <TripSettingsPage />,
})

const tripDetailsSettingsRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/settings/details',
  component: () => <TripDetailsSettingsPage />,
})

const tripPermissionsSettingsRoute = createRoute({
  getParentRoute: () => tripsRoute,
  path: '/$tripId/settings/permissions',
  component: () => <TripPermissionsPage />,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  publicRoute.addChildren([
    registerRoute,
    signUpRoute,
    loginRoute,
    authCallbackRoute,
    signInRoute,
    forgotPasswordRoute,
    verifyEmailRoute,
    resetPasswordRoute,
    invitationRoute,
    invitationEmailRoute,
    privacyRoute,
    termsRoute,
  ]),
  privateRoute.addChildren([
    profileRoute,
    profileEditRoute,
    tripsRoute.addChildren([
      tripsIndexRoute,
      createTripRoute,
      tripRoute,
      participantsRoute,
      participantPermissionsRoute,
      eventRoute,
      eventDetailRoute,
      addEventRoute,
      editEventRoute,
      expensesRoute,
      addExpenseRoute,
      editExpenseRoute,
      tripNotFoundRoute,
      packingListRoute,
      tripSettingsRoute,
      tripDetailsSettingsRoute,
      tripPermissionsSettingsRoute,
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
      updateUserSummary: () => {},
    },
  },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
