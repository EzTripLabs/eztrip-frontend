import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import type { GenerateInvitationLinkService } from '@/services/trip-invitations'
import { QueryKeys } from '@/types/query-keys'
import { useClipboard } from '@/utils/use-clipboard'
import { useShare } from '@/utils/use-share'

type UseParticipantsPageModelProps = {
  generateInvitationLinkService: GenerateInvitationLinkService
}
export const useParticipantsPageModel = ({ generateInvitationLinkService }: UseParticipantsPageModelProps) => {
  const navigate = useNavigate()
  const { tripId } = useParams({ from: '/private/trips/$tripId/participants' })
  const { share } = useShare()
  const { copy } = useClipboard()

  const [mustGenerateInvitationLink, setMustGenerateInvitationLink] = useState(false)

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
        title: 'Invitation to {{trip_name}}',
        text: 'Enter using this link',
        url: data?.invitationUrl,
      })
    }
  }

  return {
    navigate,
    onShareInvitationLinkDrawerOpenChange: (isOpen: boolean) => setMustGenerateInvitationLink(isOpen),
    invitationLink: data?.invitationUrl,
    isInvitationLinkLoading: isLoading,
    copyInvitationLink,
    shareInvitationLink,
  }
}
