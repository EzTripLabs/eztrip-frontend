import { create } from 'zustand'
import type { User } from '@/types/user-types'

export type AuthStoreState = {
  user: User | undefined
  accessToken: string
  isAuthenticated: boolean
  authenticate: (user: User, accessToken: string) => Promise<void>
  clearAuthState: () => void
}

export const useAuthStore = create<AuthStoreState>()(set => ({
  user: undefined,
  accessToken: '',
  isAuthenticated: false,
  authenticate: async (user: User, accessToken: string) => set({ user, accessToken, isAuthenticated: true }),
  clearAuthState: () => set({ user: undefined, accessToken: '', isAuthenticated: false }),
}))
