import { create } from 'zustand'
import type { UserSummary } from '@/types/user-types'

export type AuthStoreState = {
  userSummary: UserSummary | undefined
  accessToken: string
  isAuthenticated: boolean
  authenticate: (user: UserSummary, accessToken: string) => Promise<void>
  clearAuthState: () => void
}

export const useAuthStore = create<AuthStoreState>()(set => ({
  userSummary: undefined,
  accessToken: '',
  isAuthenticated: false,
  authenticate: async (userSummary, accessToken) => set({ userSummary, accessToken, isAuthenticated: true }),
  clearAuthState: () => set({ userSummary: undefined, accessToken: '', isAuthenticated: false }),
}))
