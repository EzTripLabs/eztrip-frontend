import { useMutation, useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from '@tanstack/react-router'
import { isAxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { RequestAccessService, ValidateInvitationLinkService } from '@/services/invitation-links'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'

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

  const { data, error, isLoading } = useQuery({
    queryKey: [QueryKeys.ValidateInvitationLink],
    queryFn: async ({ signal }) => validateInvitationLinkService({ token }, signal),
    enabled: !!token,
    retry: 1,
  })

  const { mutateAsync } = useMutation({
    mutationFn: requestAccessService,
    onSuccess: () => {
      navigate({ to: '/trips' })

      toast.success(t('Access requested successfully! You will be notified when there are updates.'))
    },
    onError: errorHandler,
  })

  const isInvitationLinkExpired =
    isAxiosError(error) && error?.response?.data?.errorMessages?.at(0)?.message === 'The invitation link has expired.'

  return {
    preview: data,
    isPreviewLoading: isLoading,
    isInvitationLinkExpired,
    isUserLoggedIn,
    requestAccess: () => mutateAsync({ token }),
    navigateToLoginPage: () => navigate({ to: '/login', search: { redirectTo: pathname } }),
    navigateToRegisterPage: () => navigate({ to: '/register', search: { redirectTo: pathname } }),
  }
}
