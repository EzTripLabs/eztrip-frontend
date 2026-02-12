import { defaultQueryClient } from '@/lib/query-client'
import { browserStorage } from '@/stores/browser-storage'
import type { UserSummary } from '@/types/user-types'
import { eztripApi } from '../eztrip-api'

export type RegisterService = (body: { name: string; email: string; password: string }) => Promise<void>

export const registerService: RegisterService = async body => {
  await eztripApi.post('/auth/register', body)
}

export type AuthResponse = {
  accessToken: string
  userSummary: UserSummary
}

export type LoginService = (body: { email: string; password: string }) => Promise<AuthResponse>

export const loginService: LoginService = async body => {
  const { data } = await eztripApi.post<AuthResponse>('/auth/login', body)

  browserStorage.set('logged-in', 'true')

  defaultQueryClient.clear()

  return data
}

export type RefreshService = () => Promise<AuthResponse>

export const refreshService: RefreshService = async () => {
  const { data } = await eztripApi.post<AuthResponse>('/auth/refresh')

  return data
}

export type LogoutService = () => Promise<void>

export const logoutService: LogoutService = async () => {
  browserStorage.remove('logged-in')

  defaultQueryClient.clear()

  await eztripApi.post<AuthResponse>('/auth/logout')
}
