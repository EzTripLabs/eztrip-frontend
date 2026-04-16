import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { groupedPermissions } from '@/pages/create-trip/page-model'
import {
  type GetTripByIdService,
  type GetTripPermissionsService,
  type UpdateTripPermissionsService,
} from '@/services/trips'
import { DEFAULT_PERMISSIONS, DEFAULT_PERMISSIONS_KEYS, type Permission } from '@/types/permissions-types'
import { QueryKeys } from '@/types/query-keys'
import { useErrorHandler } from '@/utils/use-error-handler'

const permissionsFormSchema = z.object({
  permissions: z.record(z.enum(DEFAULT_PERMISSIONS_KEYS), z.boolean()),
  applyToAllParticipants: z.boolean(),
  selectedParticipantIds: z.array(z.string()),
})

type UseTripSettingsPermissionsPageModelProps = {
  getTripByIdService: GetTripByIdService
  getTripPermissionsService: GetTripPermissionsService
  updateTripPermissionsService: UpdateTripPermissionsService
}

export const useTripSettingsPermissionsPageModel = ({
  getTripByIdService,
  getTripPermissionsService,
  updateTripPermissionsService,
}: UseTripSettingsPermissionsPageModelProps) => {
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
    onSuccess: async () => {
      navigate({ to: '/trips/$tripId/settings', params: { tripId: tripId ?? '' } })
      toast.success('Trip permissions updated successfully')
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTripPermissions, tripId] })
    },
    onError: errorHandler,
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
    tripId,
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
