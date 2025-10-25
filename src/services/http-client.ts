import axios from 'axios'

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

httpClient.interceptors.request.use(cfg => {
  // pegar token do store
  // const token = getAuthToken()
  // if (token) cfg.headers!['Authorization'] = `Bearer ${token}`
  return cfg
})
