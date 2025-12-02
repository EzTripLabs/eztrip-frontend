import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { defaultQueryClient } from './lib/query-client'
import { router } from './routes'
import { useAuthStore } from './stores/auth-store'

export const App = () => {
  const state = useAuthStore()

  return (
    <QueryClientProvider client={defaultQueryClient}>
      <RouterProvider router={router} context={{ authState: state }} />
    </QueryClientProvider>
  )
}
