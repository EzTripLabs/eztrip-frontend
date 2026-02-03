import { useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from '@tanstack/react-router'
import type { ValidateInvitationLinkService } from '@/services/invitation-links'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'

type UseInvitationPageModelProps = {
  userSummary: UserSummary | undefined
  validateInvitationLinkService: ValidateInvitationLinkService
}
export const useInvitationPageModel = ({ userSummary, validateInvitationLinkService }: UseInvitationPageModelProps) => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { token } = useParams({ from: '/public/invitation/$token' })

  const isUserLoggedIn = !!userSummary?.id

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.ValidateInvitationLink],
    queryFn: async ({ signal }) => validateInvitationLinkService({ token }, signal),
    enabled: !!token,
  })

  return {
    tripSummary,
    isTripLoading,
    isUserLoggedIn,
    requestAccess: () => {},
    navigateToLoginPage: () => navigate({ to: '/login', search: { redirectTo: pathname } }),
    navigateToRegisterPage: () => navigate({ to: '/register', search: { redirectTo: pathname } }),
  }
}
