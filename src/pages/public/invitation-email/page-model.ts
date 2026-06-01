import { useMutation, useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { AcceptEmailInvitationService, ValidateEmailInvitationService } from '@/services/email-invitations'
import { useAuthStore } from '@/stores/auth-store'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'
import { getEmailFromToken } from '@/utils/get-email-from-token'

type UseInvitationEmailPageModelProps = {
  userSummary: UserSummary | undefined
  validateEmailInvitationService: ValidateEmailInvitationService
  acceptEmailInvitationService: AcceptEmailInvitationService
}

export const useInvitationEmailPageModel = ({
  userSummary,
  validateEmailInvitationService,
  acceptEmailInvitationService,
}: UseInvitationEmailPageModelProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { token } = useParams({ from: '/public/invitation/email/$token' })
  const { accessToken } = useAuthStore()

  const accountEmail = getEmailFromToken(accessToken)

  const { errorHandler } = useErrorHandler()

  const isUserLoggedIn = !!userSummary?.id

  const { data, isLoading } = useQuery({
    queryKey: [QueryKeys.ValidateEmailInvitation, token],
    queryFn: async ({ signal }) => validateEmailInvitationService({ token }, signal),
    enabled: !!token,
    retry: 1,
  })

  const { mutateAsync: acceptInvitation, isPending: isAccepting } = useMutation({
    mutationFn: acceptEmailInvitationService,
    onSuccess: ({ tripId }) => {
      toast.success(t('You joined the trip!'))

      navigate({ to: '/trips/$tripId', params: { tripId } })
    },
    onError: errorHandler,
  })

  const isInvitationExpired = data?.isExpired ?? false
  const isAlreadyAccepted = data?.isAccepted ?? false

  const emailMatch = isUserLoggedIn && data?.email ? accountEmail?.toLowerCase() === data.email.toLowerCase() : false

  const handleAccept = () => {
    if (!emailMatch) {
      return
    }

    acceptInvitation({ token })
  }

  return {
    preview: data,
    isPreviewLoading: isLoading,
    isInvitationExpired,
    isAlreadyAccepted,
    isUserLoggedIn,
    emailMatch,
    isAccepting,
    acceptInvitation: handleAccept,
    navigateToLoginPage: () => navigate({ to: '/login', search: { redirectTo: pathname } }),
    navigateToRegisterPage: () => navigate({ to: '/register', search: { redirectTo: pathname } }),
  }
}
