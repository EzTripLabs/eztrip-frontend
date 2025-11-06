import { create } from 'zustand'
import type { User } from '@/types/user-types'

export type AuthStoreState = {
  isAuthenticated: boolean
  user: User | undefined
  authenticate: (user: User) => Promise<void>
}

export const useAuthStore = create<AuthStoreState>()(set => ({
  user: undefined,
  isAuthenticated: false,
  authenticate: async (user: User) => set({ user, isAuthenticated: true }),
}))
