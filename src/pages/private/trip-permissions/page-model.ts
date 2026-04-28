import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { groupedPermissions } from '@/pages/private/create-trip/page-model'
import {
  type GetTripByIdService,
  type GetTripPermissionsResponse,
  type GetTripPermissionsService,
  type UpdateTripPermissionsService,
} from '@/services/trips'
import { DEFAULT_PERMISSIONS, type Permission } from '@/types/permissions-types'
import { QueryKeys } from '@/types/query-keys'

const permissionsFormSchema = z.object({
  permissions: z.record(z.string(), z.boolean()),
  applyToAllParticipants: z.boolean(),
  selectedParticipantIds: z.array(z.string()),
})

type UseTripPermissionsPageModelProps = {
  getTripByIdService: GetTripByIdService
  getTripPermissionsService: GetTripPermissionsService
  updateTripPermissionsService: UpdateTripPermissionsService
}

export const useTripPermissionsPageModel = ({
  getTripByIdService,
  getTripPermissionsService,
  updateTripPermissionsService,
}: UseTripPermissionsPageModelProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { tripId } = useParams({ strict: false })
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId ?? '', signal),
    enabled: !!tripId,
  })

  const { data: tripPermissions, isLoading: isPermissionsLoading } = useQuery({
    queryKey: [QueryKeys.GetTripPermissions, tripId],
    queryFn: ({ signal }) => getTripPermissionsService(tripId ?? '', signal),
    enabled: !!tripId,
  })

  const form = useForm({
    resolver: zodResolver(permissionsFormSchema),
    mode: 'onTouched',
    defaultValues: {
      permissions: DEFAULT_PERMISSIONS,
      applyToAllParticipants: false,
      selectedParticipantIds: [],
    },
  })

  useEffect(() => {
    if (!tripPermissions) {
      return
    }

    form.reset({
      permissions: {
        ...DEFAULT_PERMISSIONS,
        ...Object.fromEntries(
          tripPermissions.permissions.map(permission => [permission.module, permission.value === 'true']),
        ),
      },
      applyToAllParticipants: false,
      selectedParticipantIds: [],
    })
  }, [form, tripPermissions])

  const { mutateAsync: savePermissions, isPending: isSaving } = useMutation({
    mutationFn: updateTripPermissionsService,
    onMutate(variables, context) {
      const queryKey = [QueryKeys.GetTripPermissions, variables.tripId]

      const previousData = context.client.getQueryData<GetTripPermissionsResponse | undefined>(queryKey)

      context.client.setQueryData<GetTripPermissionsResponse>(queryKey, () => {
        return {
          permissions: variables.permissions,
        }
      })

      return { queryKey, previousData }
    },
    onSuccess: async () => {
      navigate({ to: '/trips/$tripId/settings', params: { tripId: tripId ?? '' } })
      toast.success(t('Trip permissions updated successfully'))
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTripPermissions, tripId] })
    },
    onError: (error, _variables, onMutateResult, context) => {
      if (onMutateResult) {
        context.client.setQueryData<GetTripPermissionsResponse | undefined>(
          onMutateResult?.queryKey,
          onMutateResult?.previousData,
        )
      }

      errorHandler(error)
    },
  })

  const participants = (tripSummary?.participants ?? []).filter(participant => !participant.isAdmin)
  const applyToAllParticipants = form.watch('applyToAllParticipants')
  const selectedParticipantIds = form.watch('selectedParticipantIds')

  const toggleParticipant = (participantId: string) => {
    const current = form.getValues('selectedParticipantIds')
    const next = current.includes(participantId)
      ? current.filter(id => id !== participantId)
      : [...current, participantId]

    form.setValue('selectedParticipantIds', next, { shouldDirty: true })
  }

  const handleSubmit = form.handleSubmit(async values => {
    await savePermissions({
      tripId: tripId ?? '',
      permissions: Object.entries(values.permissions).map(([module, value]) => ({
        module,
        value: String(value),
      })) as Permission[],
      applyToAllParticipants: values.applyToAllParticipants,
      participantIds: values.applyToAllParticipants ? [] : values.selectedParticipantIds,
    })
  })

  return {
    tripSummary,
    form,
    handleSubmit,
    groupedPermissions,
    participants,
    applyToAllParticipants,
    selectedParticipantIds,
    toggleParticipant,
    isLoading: isTripLoading || isPermissionsLoading,
    isSaving,
  }
}
