import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { emailSchema } from '@/components/email-list-manager'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { SendEmailInvitationsService } from '@/services/email-invitations'
import type { CreateTripService } from '@/services/trips'
import { DEFAULT_PERMISSIONS, type Permission, type PermissionKey } from '@/types/permissions-types'
import { QueryKeys } from '@/types/query-keys'

export const groupedPermissions: { groupLabel: string; permissions: { label: string; permission: PermissionKey }[] }[] =
  [
    {
      groupLabel: 'Trip',
      permissions: [{ label: 'Edit trip informations', permission: 'Trip.Edit' }],
    },
    {
      groupLabel: 'Invitations',
      permissions: [
        { label: 'Invite other participants', permission: 'Invitations.InviteOtherParticipants' },
        { label: 'Accept invitations', permission: 'Invitations.AcceptInvitations' },
      ],
    },
    {
      groupLabel: 'Events',
      permissions: [{ label: 'Add events', permission: 'Events.Add' }],
    },
    {
      groupLabel: 'Expenses',
      permissions: [{ label: 'Add expenses', permission: 'Expenses.Add' }],
    },
  ]

const createTripFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }).max(255).trim(),
  destination: z.string().min(2, { message: 'Destination must be at least 2 characters' }).max(255).trim(),
  period: z
    .object({
      startDate: z.date({ error: 'Start date is required' }),
      endDate: z.date({ error: 'End date is required' }),
    })
    .refine(val => val.startDate && val.endDate && val.startDate <= val.endDate, {
      error: 'End date must be after start date',
    }),
  permissions: z.record(z.string(), z.boolean()),
  invitedEmails: z.array(emailSchema),
})

const MAX_STEP = 3

type UseCreateTripModelProps = {
  createTripService: CreateTripService
  sendEmailInvitationsService: SendEmailInvitationsService
}

export const useCreateTripModel = ({ createTripService, sendEmailInvitationsService }: UseCreateTripModelProps) => {
  const { t } = useTranslation()

  const navigate = useNavigate()

  const [step, setStep] = useState(1)

  const {
    register,
    control,
    handleSubmit: handleFormSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createTripFormSchema),
    defaultValues: {
      name: '',
      destination: '',
      period: { startDate: undefined, endDate: undefined },
      permissions: DEFAULT_PERMISSIONS,
      invitedEmails: [],
    },
  })

  const queryClient = useQueryClient()

  const { errorHandler } = useErrorHandler()

  const { mutateAsync: createTripMutation } = useMutation({
    mutationFn: createTripService,
    onSuccess: ({ tripId }) => {
      navigate({ to: '/trips/$tripId', params: { tripId } })

      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTrips] })
    },
    onError: errorHandler,
  })

  const { mutateAsync: sendEmailInvitationsMutation } = useMutation({
    mutationFn: sendEmailInvitationsService,
    onSuccess: ({ sent, errors }) => {
      if (sent > 0) {
        toast.success(t('Invitations sent successfully'))
      }

      if (errors.length > 0) {
        const errorMessages = errors.map(err => t(err.error, err.errorValues ?? {})).join(', ')

        toast.error(errorMessages)
      }
    },
    onError: errorHandler,
  })

  const nextStep = async () => {
    if (step === 1) {
      const valid = await trigger(['name', 'destination', 'period'])

      if (!valid) {
        return
      }
    }

    if (step < MAX_STEP) {
      setStep(s => s + 1)
    }
  }

  const backStep = () => {
    if (step > 1) {
      setStep(s => s - 1)

      return
    }

    navigate({ to: '..' })
  }

  const handleSubmit = handleFormSubmit(async values => {
    if (step < MAX_STEP) {
      nextStep()

      return
    }

    const result = await createTripMutation({
      name: values.name,
      destination: values.destination,
      startAt: values.period.startDate,
      endAt: values.period.endDate,
      permissions: Object.entries(values.permissions).map(([key, value]) => ({
        module: key,
        value: String(value),
      })) as Permission[],
    })

    if (!result?.tripId) {
      return
    }

    if (values.invitedEmails.length > 0) {
      try {
        await sendEmailInvitationsMutation({
          tripId: result?.tripId,
          emails: values.invitedEmails,
        })
      } catch {
        toast.error(t('Failed to send invitations. Please try again.'))
      }
    }

    // navigate({ to: '/trips/$tripId', params: { tripId } })

    // queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTrips] })
  })

  return {
    register,
    control,
    handleSubmit,
    trigger,
    errors,
    isSubmitting,
    step,
    maxStep: MAX_STEP,
    nextStep,
    backStep,
    groupedPermissions,
  }
}
