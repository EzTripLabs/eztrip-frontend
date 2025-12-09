import axios from 'axios'
import { useAuthStore } from '@/stores/auth-store'
import { type AuthResponse, logoutService } from './auth'

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

httpClient.interceptors.request.use(cfg => {
  const token = useAuthStore.getState().accessToken

  if (token) cfg.headers.Authorization = `Bearer ${token}`

  return cfg
})

httpClient.interceptors.response.use(
  res => res,
  async error => {
    if (error.response?.status === 401) {
      try {
        const response = await axios.post<AuthResponse, AuthResponse>(
          `${import.meta.env.VITE_API_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        )

        const { accessToken, userSummary } = response

        // atualiza o estado global
        useAuthStore.getState().authenticate(userSummary, accessToken)

        // repete a requisição original com o novo token
        error.config.headers.Authorization = `Bearer ${accessToken}`

        return httpClient.request(error.config)
      } catch {
        await logoutService()
      }
    }
    return Promise.reject(error)
  },
)
