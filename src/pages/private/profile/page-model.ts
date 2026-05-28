import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { DeleteAccountService } from '@/services/users'
import { useAuthStore } from '@/stores/auth-store'

type UseProfilePageModelProps = {
  deleteAccountService: DeleteAccountService
}

export const useProfilePageModel = ({ deleteAccountService }: UseProfilePageModelProps) => {
  const navigate = useNavigate()
  const { errorHandler } = useErrorHandler()
  const userSummary = useAuthStore(s => s.userSummary)
  const clearAuthState = useAuthStore(s => s.clearAuthState)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const { mutateAsync: deleteAccount, isPending: isDeleting } = useMutation({
    mutationFn: deleteAccountService,
    onSuccess: () => {
      clearAuthState()
      navigate({ to: '/login' })
    },
    onError: errorHandler,
  })

  const handleDeleteAccount = () => {
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    try {
      await deleteAccount()
    } finally {
      setIsDeleteDialogOpen(false)
    }
  }

  const handleCloseDialog = () => {
    setIsDeleteDialogOpen(false)
  }

  return {
    userSummary,
    isDeleteDialogOpen,
    isDeleting,
    handleDeleteAccount,
    handleConfirmDelete,
    handleCloseDialog,
  }
}
