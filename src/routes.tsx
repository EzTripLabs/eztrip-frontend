import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { LoginPage } from '@/pages/auth/login/page'
import { RegisterPage } from '@/pages/auth/register/page'
import { RootComponent } from './root-component'

const rootRoute = createRootRoute({
  component: RootComponent,
  errorComponent: () => <div>Erro inesperado!</div>,
  notFoundComponent: () => <div>Página não encontrada</div>,
})

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterPage,
})

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
})

const routeTree = rootRoute.addChildren([registerRoute, loginRoute])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
