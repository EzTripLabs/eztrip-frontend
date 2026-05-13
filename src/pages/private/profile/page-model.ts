import { useAuthStore } from '@/stores/auth-store'

export const useProfilePageModel = () => {
  const userSummary = useAuthStore(s => s.userSummary)

  return {
    userSummary,
  }
}
