import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import z from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { groupedPermissions } from '@/pages/private/create-trip/page-model'
import type {
  GetParticipantPermissionsResponse,
  GetParticipantPermissionsService,
  UpdateParticipantPermissionsService,
} from '@/services/participants'
import type { GetTripByIdService } from '@/services/trips'
import type { Permission } from '@/types/permissions-types'
import { DEFAULT_PERMISSIONS } from '@/types/permissions-types'
import { QueryKeys } from '@/types/query-keys'

const permissionsFormSchema = z.object({
  permissions: z.record(z.string(), z.boolean()),
})

type UseParticipantPermissionsPageModelProps = {
  getTripByIdService: GetTripByIdService
  getParticipantPermissionsService: GetParticipantPermissionsService
  updateParticipantPermissionsService: UpdateParticipantPermissionsService
}

export const useParticipantPermissionsPageModel = ({
  getTripByIdService,
  getParticipantPermissionsService,
  updateParticipantPermissionsService,
}: UseParticipantPermissionsPageModelProps) => {
  const navigate = useNavigate()
  const { tripId, participantId } = useParams({
    from: '/private/trips/$tripId/participants/$participantId/permissions',
  })
  const { errorHandler } = useErrorHandler()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId ?? '', signal),
    enabled: !!tripId,
  })

  const { data: participantPermissions, isLoading: isPermissionsLoading } = useQuery({
    queryKey: [QueryKeys.GetParticipantPermissions, tripId, participantId],
    queryFn: ({ signal }) => getParticipantPermissionsService({ tripId, participantId }, signal),
    enabled: !!tripId && !!participantId,
  })

  const form = useForm({
    resolver: zodResolver(permissionsFormSchema),
    mode: 'onTouched',
    defaultValues: {
      permissions: DEFAULT_PERMISSIONS,
    },
  })

  useEffect(() => {
    if (!participantPermissions) {
      return
    }

    form.reset({
      permissions: {
        ...DEFAULT_PERMISSIONS,
        ...Object.fromEntries(
          participantPermissions.permissions.map(permission => [permission.module, permission.value === 'true']),
        ),
      },
    })
  }, [form, participantPermissions])

  const { mutateAsync: savePermissions, isPending: isSaving } = useMutation({
    mutationFn: updateParticipantPermissionsService,
    onMutate(variables, context) {
      const queryKey = [QueryKeys.GetParticipantPermissions, variables.tripId, variables.participantId]

      const previousData = context.client.getQueryData<GetParticipantPermissionsResponse | undefined>(queryKey)

      context.client.setQueryData<GetParticipantPermissionsResponse>(queryKey, oldData => {
        return {
          isAdmin: oldData?.isAdmin ?? false,
          permissions: variables.permissions,
        }
      })

      return { queryKey, previousData }
    },
    onSuccess: async () => {
      navigate({ to: '/trips/$tripId/participants', params: { tripId: tripId ?? '' } })
      toast.success(t('Participant permissions updated successfully'))
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetParticipantPermissions, tripId, participantId] })
    },
    onError: (error, _variables, onMutateResult, context) => {
      if (onMutateResult) {
        context.client.setQueryData<GetParticipantPermissionsResponse | undefined>(
          onMutateResult?.queryKey,
          onMutateResult?.previousData,
        )
      }

      errorHandler(error)
    },
  })

  const participant = tripSummary?.participants.find(item => item.userId === participantId) ?? null

  const handleSubmit = form.handleSubmit(async values => {
    await savePermissions({
      tripId: tripId ?? '',
      participantId: participantId ?? '',
      permissions: Object.entries(values.permissions).map(([module, value]) => ({
        module,
        value: String(value),
      })) as Permission[],
    })
  })

  return {
    tripSummary,
    participant,
    form,
    handleSubmit,
    groupedPermissions,
    isLoading: isTripLoading || isPermissionsLoading,
    isSaving,
  }
}
