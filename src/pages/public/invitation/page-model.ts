import { useMutation, useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import type { RequestAccessService, ValidateInvitationLinkService } from '@/services/invitation-links'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'
import { useErrorHandler } from '@/utils/use-error-handler'

type UseInvitationPageModelProps = {
  userSummary: UserSummary | undefined
  validateInvitationLinkService: ValidateInvitationLinkService
  requestAccessService: RequestAccessService
}
export const useInvitationPageModel = ({
  userSummary,
  validateInvitationLinkService,
  requestAccessService,
}: UseInvitationPageModelProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { token } = useParams({ from: '/public/invitation/$token' })
  const { errorHandler } = useErrorHandler()

  const isUserLoggedIn = !!userSummary?.id

  const { data, isLoading } = useQuery({
    queryKey: [QueryKeys.ValidateInvitationLink],
    queryFn: async ({ signal }) => validateInvitationLinkService({ token }, signal),
    enabled: !!token,
  })

  const { mutateAsync } = useMutation({
    mutationFn: requestAccessService,
    onSuccess: () => {
      navigate({ to: '/trips' })

      toast.success(t('Access requested successfully! You will be notified when there are updates.'))
    },
    onError: errorHandler,
  })

  return {
    preview: data,
    isPreviewLoading: isLoading,
    isUserLoggedIn,
    requestAccess: () => mutateAsync({ token }),
    navigateToLoginPage: () => navigate({ to: '/login', search: { redirectTo: pathname } }),
    navigateToRegisterPage: () => navigate({ to: '/register', search: { redirectTo: pathname } }),
  }
}
