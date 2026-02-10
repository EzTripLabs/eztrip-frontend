import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetTrip } from '@/hooks/actions/use-get-trip'
import type { GenerateInvitationLinkService } from '@/services/trip-invitations'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'
import { useClipboard } from '@/utils/use-clipboard'
import { useShare } from '@/utils/use-share'

type UseParticipantsPageModelProps = {
  userSummary: UserSummary | undefined
  generateInvitationLinkService: GenerateInvitationLinkService
}

export const useParticipantsPageModel = ({
  userSummary,
  generateInvitationLinkService,
}: UseParticipantsPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/participants' })
  const { share } = useShare()
  const { copy } = useClipboard()

  const [mustGenerateInvitationLink, setMustGenerateInvitationLink] = useState(false)

  const { tripSummary } = useGetTrip({ tripId })

  const { data, isLoading } = useQuery({
    queryKey: [QueryKeys.GenerateInvitationLink, tripId],
    queryFn: ({ signal }) => generateInvitationLinkService({ tripId }, signal),
    enabled: !!tripId && mustGenerateInvitationLink,
  })

  const copyInvitationLink = () => {
    if (data?.invitationUrl) {
      copy(data?.invitationUrl)
    }
  }

  const shareInvitationLink = () => {
    if (data?.invitationUrl) {
      share({
        title: t('Invitation to {{tripName}}', { tripName: tripSummary?.name }),
        text: t('Enter using this link'),
        url: data?.invitationUrl,
      })
    }
  }

  const participants =
    tripSummary?.participants.sort(
      (a, b) => Number(b.userId === userSummary?.id) - Number(a.userId === userSummary?.id),
    ) ?? []

  return {
    tripId,
    userSummary,
    navigate,
    onShareInvitationLinkDrawerOpenChange: (isOpen: boolean) => setMustGenerateInvitationLink(isOpen),
    invitationLink: data?.invitationUrl,
    isInvitationLinkLoading: isLoading,
    copyInvitationLink,
    shareInvitationLink,
    participants,
  }
}
