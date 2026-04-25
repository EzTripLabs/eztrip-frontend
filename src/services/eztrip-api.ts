import axios from 'axios'
import { useAuthStore } from '@/stores/auth-store'
import { type AuthResponse, logoutService } from './auth'

const rawApiUrl = import.meta.env.VITE_API_URL ?? ''

export const eztripApiUrl = rawApiUrl?.endsWith('/') ? rawApiUrl?.slice(0, -1) : rawApiUrl

export const eztripApi = axios.create({
  baseURL: eztripApiUrl,
  withCredentials: true,
})

eztripApi.interceptors.request.use(cfg => {
  const token = useAuthStore.getState().accessToken

  if (token) {
    cfg.headers.Authorization = `Bearer ${token}`
  }

  return cfg
})

eztripApi.interceptors.response.use(
  res => res,
  async error => {
    if (error.response?.status === 401) {
      try {
        const response = await axios.post<AuthResponse>(`${eztripApiUrl}/auth/refresh`, {}, { withCredentials: true })

        const { accessToken, userSummary } = response.data

        // atualiza o estado global
        useAuthStore.getState().authenticate(userSummary, accessToken)

        // repete a requisição original com o novo token
        error.config.headers.Authorization = `Bearer ${accessToken}`

        return eztripApi.request(error.config)
      } catch {
        await logoutService()

        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)
