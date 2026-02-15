import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  type RegisteredRouter,
  RouterProvider,
  useLocation,
} from '@tanstack/react-router'
import { type RenderOptions, render, waitFor } from '@testing-library/react'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { expect } from 'vitest'
import { resources } from '@/i18n'
import type { RouterContext } from '@/routes'

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  keySeparator: false,
  interpolation: {
    escapeValue: false,
  },
})

type Routes = RegisteredRouter['routesById']

type MockedRouterProps<T extends keyof Routes = keyof Routes> = {
  initialLocation?: keyof Routes | string
  mockRoute?: MockRoute<T>
  children: React.ReactNode
}

type MockRoute<T extends keyof Routes> = {
  path: T
  loaderData?: Routes[T] extends { types: { loaderData: infer LoaderData } } ? LoaderData : never
  context?: RouterContext
}

/**
 * Router wrapper component for use with renderHook and testing
 */
export const MockedRouter = ({ initialLocation = '/', mockRoute, children }: MockedRouterProps) => {
  const memoryHistory = createMemoryHistory({
    initialEntries: [initialLocation],
  })

  const testRouteTree = createRootRouteWithContext<RouterContext>()({
    component: () => (mockRoute ? <Outlet /> : children),
  })

  if (mockRoute) {
    testRouteTree.addChildren([
      createRoute({
        getParentRoute: () => testRouteTree,
        path: mockRoute.path as string,
        component: () => children,
        beforeLoad: () => mockRoute.context,
        loader: () => mockRoute.loaderData,
      }),
    ])
  }

  const router = createRouter({
    routeTree: testRouteTree,
    defaultPendingMs: 0,
    history: memoryHistory,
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

  return <RouterProvider router={router} context={mockRoute?.context} />
}

const LocationDisplay = () => {
  const location = useLocation()
  return <div data-testid="location-path">{location.pathname}</div>
}

export const renderWithProviders = async <R extends keyof Routes>(
  component: React.ReactElement,
  {
    initialLocation = '/',
    mockRoute,
    ...options
  }: { initialLocation?: string; mockRoute?: MockRoute<R> } & RenderOptions = {},
): Promise<void> => {
  const queryClient = new QueryClient()

  render(
    <QueryClientProvider client={queryClient}>
      <MockedRouter initialLocation={initialLocation} mockRoute={mockRoute}>
        {component}
        <LocationDisplay />
      </MockedRouter>
    </QueryClientProvider>,
    options,
  )

  await waitFor(() => {
    // TSR renders async, so we wait for it here
    expect(document.body).toBeInTheDocument()
  })
}
