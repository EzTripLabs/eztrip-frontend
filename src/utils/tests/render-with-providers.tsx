import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  type AnyRoute,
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
  mockRoutes?: MockRoute<T>[]
  mockRouteTree?: MockRouteNode
  children: React.ReactNode
}

type MockRoute<T extends keyof Routes> = {
  path: T | string
  loaderData?: Routes[T] extends { types: { loaderData: infer LoaderData } } ? LoaderData : never
  context?: RouterContext
  component?: () => React.ReactNode
}

type MockRouteNode = {
  id?: string
  path?: string
  loaderData?: unknown
  context?: RouterContext
  component?: () => React.ReactNode
  renderChildren?: boolean
  children?: MockRouteNode[]
}

const buildMockRouteNodes = (routes: MockRouteNode[], getParentRoute: () => AnyRoute, children: React.ReactNode) => {
  return routes.map(route => {
    const baseRouteOptions = {
      getParentRoute,
      component:
        route.component ??
        (route.children?.length ? () => <Outlet /> : route.renderChildren ? () => children : () => null),
      beforeLoad: () => route.context,
      loader: () => route.loaderData,
    }

    if (!route.path && !route.id) {
      throw new Error('mockRouteTree nodes must define either path or id')
    }

    let builtRoute: AnyRoute

    if (route.path) {
      builtRoute = createRoute({
        ...baseRouteOptions,
        path: route.path,
      })
    } else {
      const routeId = route.id

      if (!routeId) {
        throw new Error('mockRouteTree nodes without path must define an id')
      }

      builtRoute = createRoute({
        ...baseRouteOptions,
        id: routeId,
      })
    }

    if (route.children?.length) {
      builtRoute.addChildren(buildMockRouteNodes(route.children, () => builtRoute as never, children))
    }

    return builtRoute
  })
}

/**
 * Router wrapper component for use with renderHook and testing
 */
export const MockedRouter = ({
  initialLocation = '/',
  mockRoute,
  mockRoutes,
  mockRouteTree,
  children,
}: MockedRouterProps) => {
  const memoryHistory = createMemoryHistory({
    initialEntries: [initialLocation],
  })

  const routesToMock = mockRoutes ?? (mockRoute ? [mockRoute] : [])
  const hasMockRouteTree = Boolean(mockRouteTree)

  const testRouteTree = createRootRouteWithContext<RouterContext>()({
    component: () => (hasMockRouteTree || routesToMock.length > 0 ? <Outlet /> : children),
  })

  if (mockRouteTree) {
    testRouteTree.addChildren(buildMockRouteNodes([mockRouteTree], () => testRouteTree, children))
  } else if (routesToMock.length > 0) {
    testRouteTree.addChildren([
      ...routesToMock.map((currentRoute, index) =>
        createRoute({
          getParentRoute: () => testRouteTree,
          path: currentRoute.path as string,
          component: currentRoute.component ?? (index === 0 ? () => children : () => null),
          beforeLoad: () => currentRoute.context,
          loader: () => currentRoute.loaderData,
        }),
      ),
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
        updateUserSummary: () => {},
      },
    },
  })

  return <RouterProvider router={router} context={mockRoute?.context ?? mockRoutes?.[0]?.context} />
}

const LocationDisplay = () => {
  const location = useLocation()
  return <div data-testid="location-path">{location.href}</div>
}

export const renderWithProviders = async <R extends keyof Routes>(
  component: React.ReactElement,
  {
    initialLocation = '/',
    mockRoute,
    mockRoutes,
    mockRouteTree,
    ...options
  }: {
    initialLocation?: string
    mockRoute?: MockRoute<R>
    mockRoutes?: MockRoute<R>[]
    mockRouteTree?: MockRouteNode
  } & RenderOptions = {},
): Promise<void> => {
  const queryClient = new QueryClient()

  render(
    <QueryClientProvider client={queryClient}>
      <MockedRouter
        initialLocation={initialLocation}
        mockRoute={mockRoute}
        mockRoutes={mockRoutes}
        mockRouteTree={mockRouteTree}
      >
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
