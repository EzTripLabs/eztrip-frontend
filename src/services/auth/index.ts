import { defaultQueryClient } from '@/lib/query-client'
import { browserStorage } from '@/stores/browser-storage'
import type { UserSummary } from '@/types/user-types'
import { eztripApi } from '../eztrip-api'

export type RegisterService = (body: {
  name: string
  email: string
  password: string
  afterVerifyEmailRedirectToPath?: string
}) => Promise<void>

export const registerService: RegisterService = async body => {
  await eztripApi.post('/auth/register', body)
}

export type ResendVerificationEmailService = (body: {
  email: string
  afterVerifyEmailRedirectToPath?: string
}) => Promise<void>

export const resendVerificationEmailService: ResendVerificationEmailService = async body => {
  await eztripApi.post('/auth/verify-email/resend', body)
}

export type ConfirmEmailService = (body: { token: string }) => Promise<void>

export const confirmEmailService: ConfirmEmailService = body => eztripApi.post('/auth/verify-email/confirm', body)

export type ForgotPasswordService = (body: { email: string }) => Promise<void>

export const forgotPasswordService: ForgotPasswordService = async body => {
  await eztripApi.post('/auth/forgot-password', body)
}

export type ResetPasswordService = (body: { token: string; newPassword: string }) => Promise<void>

export const resetPasswordService: ResetPasswordService = async body => {
  await eztripApi.post('/auth/reset-password', body)
}

export type AuthResponse = {
  accessToken: string
  userSummary: UserSummary
}

export type LoginService = (body: { email: string; password: string }) => Promise<AuthResponse>

export const loginService: LoginService = async body => {
  const { data } = await eztripApi.post<AuthResponse>('/auth/login', body)

  resetAuthenticatedSession()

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

export const resetAuthenticatedSession = () => {
  browserStorage.set('logged-in', 'true')
  defaultQueryClient.clear()
}

export type RedirectToGoogleSignInService = (redirectTo?: string) => void

export const redirectToGoogleSignInService: RedirectToGoogleSignInService = redirectTo => {
  const baseUrl = import.meta.env.VITE_API_URL

  let url = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}auth/google/start`

  if (redirectTo) {
    url += `?redirectTo=${encodeURIComponent(redirectTo)}`
  }

  window.location.assign(url.toString())
}
