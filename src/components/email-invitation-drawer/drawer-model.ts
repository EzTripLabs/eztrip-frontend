import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type {
  GetEmailInvitationsService,
  RevokeEmailInvitationService,
  SendEmailInvitationsService,
} from '@/services/email-invitations'
import { QueryKeys } from '@/types/query-keys'

type UseEmailInvitationDrawerModelProps = {
  tripId: string
  sendEmailInvitationsService: SendEmailInvitationsService
  getEmailInvitationsService: GetEmailInvitationsService
  revokeEmailInvitationService: RevokeEmailInvitationService
}

export const useEmailInvitationDrawerModel = ({
  tripId,
  sendEmailInvitationsService,
  getEmailInvitationsService,
  revokeEmailInvitationService,
}: UseEmailInvitationDrawerModelProps) => {
  const { t } = useTranslation()

  const { errorHandler } = useErrorHandler()

  const [emails, setEmails] = useState<string[]>([])
  const [resultMessage, setResultMessage] = useState<string | null>(null)

  const { data: pendingInvitations, isLoading: isLoadingInvitations } = useQuery({
    queryKey: [QueryKeys.GetEmailInvitations, tripId],
    queryFn: () => getEmailInvitationsService(tripId),
    enabled: !!tripId,
  })

  const { mutateAsync: sendEmailInvitations, isPending: isSending } = useMutation({
    mutationFn: sendEmailInvitationsService,
    onMutate() {
      setResultMessage(null)
    },
    onSuccess(data, _variables, _onMutateResult, context) {
      if (data.errors.length > 0) {
        const errorMessages = data.errors.map(err => t(err.error, err.errorValues ?? {})).join(', ')

        setResultMessage(errorMessages)
      }

      if (data.sent > 0) {
        toast.success(t('Invitations sent successfully'))

        context.client.invalidateQueries({ queryKey: [QueryKeys.GetEmailInvitations, tripId] })
      }

      setEmails([])
    },
    onError(error) {
      errorHandler(error)

      setResultMessage(t('Failed to send invitations. Please try again.'))
    },
  })

  const { mutateAsync: revokeEmailInvitation } = useMutation({
    mutationFn: revokeEmailInvitationService,
    onMutate() {
      setResultMessage(null)
    },
    onSuccess(_data, variables, _onMutateResult, context) {
      toast.success(t('Invitation revoked successfully'))

      context.client.invalidateQueries({ queryKey: [QueryKeys.GetEmailInvitations, variables.tripId] })
    },
    onError(error) {
      errorHandler(error)

      toast.error(t('Failed to revoke invitation'))
    },
  })

  const handleSendEmailInvitations = () => sendEmailInvitations({ tripId, emails })

  const handleRevokeEmailInvitation = (invitationId: string) => revokeEmailInvitation({ tripId, invitationId })

  return {
    isLoadingInvitations,
    emails,
    resultMessage,
    isSending,
    pendingInvitations,
    setEmails,
    sendInvitations: handleSendEmailInvitations,
    revokeEmailInvitation: handleRevokeEmailInvitation,
  }
}
