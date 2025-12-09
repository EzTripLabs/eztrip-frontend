import type { UserSummary } from '@/types/user-types'
import { httpClient } from '../http-client'

export type RegisterService = (body: { name: string; email: string; password: string }) => Promise<void>

export const registerService: RegisterService = async body => {
  await httpClient.post('/auth/register', body)
}

export type AuthResponse = {
  accessToken: string
  userSummary: UserSummary
}

export type LoginService = (body: { email: string; password: string }) => Promise<AuthResponse>

export const loginService: LoginService = async body => {
  const { data } = await httpClient.post<AuthResponse>('/auth/login', body)

  localStorage.setItem('eztrip:logged-in', 'true')

  return data
}

export type RefreshService = () => Promise<AuthResponse>

export const refreshService: RefreshService = async () => {
  const { data } = await httpClient.post<AuthResponse>('/auth/refresh')

  return data
}

export type LogoutService = () => Promise<void>

export const logoutService: LogoutService = async () => {
  localStorage.removeItem('eztrip:logged-in')

  await httpClient.post<AuthResponse>('/auth/logout')
}
