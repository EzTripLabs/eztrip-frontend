import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useClipboard } from '@/hooks/helpers/use-clipboard'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { useShare } from '@/hooks/helpers/use-share'
import type { RemoveParticipantService } from '@/services/participants'
import type { GenerateInvitationLinkService } from '@/services/trip-invitations'
import type { GetTripByIdService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { UserSummary } from '@/types/user-types'

type UseParticipantsPageModelProps = {
  userSummary: UserSummary | undefined

  // Services
  getTripByIdService: GetTripByIdService
  generateInvitationLinkService: GenerateInvitationLinkService
  removeParticipantService: RemoveParticipantService
}

export const useParticipantsPageModel = ({
  userSummary,
  getTripByIdService,
  generateInvitationLinkService,
  removeParticipantService,
}: UseParticipantsPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/participants' })
  const { share } = useShare()
  const { copy } = useClipboard()

  const [mustGenerateInvitationLink, setMustGenerateInvitationLink] = useState(false)

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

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

  const { errorHandler } = useErrorHandler()

  const { mutateAsync: removeParticipant } = useMutation({
    mutationFn: removeParticipantService,
    onMutate(variables, context) {
      const queryKey = [QueryKeys.GetTripById, variables.tripId]

      context.client.cancelQueries({ queryKey })

      const previousData = context.client.getQueryData(queryKey)

      context.client.setQueryData<TripSummary | undefined>(queryKey, oldData => {
        if (!oldData) {
          return undefined
        }

        const updatedParticipants = oldData?.participants.filter(p => p.userId !== variables.participantId)

        return {
          ...oldData,
          participants: updatedParticipants,
        }
      })

      return { queryKey, previousData }
    },
    onSuccess(_data, _variables, _onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: [QueryKeys.GetTrips] })

      toast.success(t('participant has been removed from the trip'))
    },
    onError(error, _, onMutateResult, context) {
      if (onMutateResult) {
        context.client.setQueryData(onMutateResult.queryKey, onMutateResult.previousData)
      }

      errorHandler(error)
    },
  })

  return {
    tripSummary,
    isTripLoading,
    userSummary,
    navigate,
    openParticipantPermissions: (participantId: string) =>
      navigate({ to: '/trips/$tripId/participants/$participantId/permissions', params: { tripId, participantId } }),
    onShareInvitationLinkDrawerOpenChange: (isOpen: boolean) => setMustGenerateInvitationLink(isOpen),
    invitationLink: data?.invitationUrl,
    isInvitationLinkLoading: isLoading,
    copyInvitationLink,
    shareInvitationLink,
    participants,
    removeParticipant,
  }
}
