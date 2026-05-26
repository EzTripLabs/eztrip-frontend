import { useAuthStore } from '@/stores/auth-store'
import type { IRealTimeHandler } from '..'

export type ForceLogoutMessage = {
  userId: string
}

export const forceLogoutHandler: IRealTimeHandler<ForceLogoutMessage> = (
  payload,
  { currentUser, toast, t, navigate },
) => {
  if (currentUser.id !== payload.userId) {
    return
  }

  useAuthStore.getState().clearAuthState()

  toast.info(t('Your account has been permanently deleted.'), { duration: 7000 })

  navigate({ to: '/login' })
}
