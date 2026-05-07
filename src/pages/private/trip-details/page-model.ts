import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { GetTripByIdService, UpdateTripService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'

const tripDetailsFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }).max(255).trim(),
  destination: z.string().min(2, { message: 'Destination must be at least 2 characters' }).max(255).trim(),
  period: z
    .object({
      startDate: z.date({ error: 'Start date is required' }),
      endDate: z.date({ error: 'End date is required' }),
    })
    .refine(value => value.startDate && value.endDate && value.startDate <= value.endDate, {
      error: 'End date must be after start date',
    }),
})

type TripDetailsFormValues = z.infer<typeof tripDetailsFormSchema>

type UseTripDetailsPageModelProps = {
  getTripByIdService: GetTripByIdService
  updateTripService: UpdateTripService
}

export const useTripDetailsPageModel = ({ getTripByIdService, updateTripService }: UseTripDetailsPageModelProps) => {
  const { tripId } = useParams({ strict: false })
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()

  const { data: tripSummary, isLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId ?? '', signal),
    enabled: !!tripId,
  })

  const form = useForm<TripDetailsFormValues>({
    resolver: zodResolver(tripDetailsFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      destination: '',
      period: {
        startDate: undefined,
        endDate: undefined,
      },
    },
  })

  useEffect(() => {
    if (!tripSummary) {
      return
    }

    form.reset({
      name: tripSummary.name,
      destination: tripSummary.destination,
      period: {
        startDate: new Date(tripSummary.startAt),
        endDate: new Date(tripSummary.endAt),
      },
    })
  }, [form, tripSummary])

  const { mutateAsync: saveTripDetails, isPending: isSaving } = useMutation({
    mutationFn: updateTripService,
    onSuccess: async (_data, variables) => {
      queryClient.setQueryData<TripSummary | undefined>([QueryKeys.GetTripById, variables.tripId], oldData => {
        if (!oldData) {
          return oldData
        }

        return {
          ...oldData,
          name: variables.name,
          destination: variables.destination,
          startAt: variables.startAt,
          endAt: variables.endAt,
          updatedAt: new Date(),
        }
      })

      queryClient.setQueryData<TripSummary[] | undefined>([QueryKeys.GetTrips], oldData => {
        if (!oldData) {
          return oldData
        }

        return oldData.map(trip =>
          trip.id === variables.tripId
            ? {
                ...trip,
                name: variables.name,
                destination: variables.destination,
                startAt: variables.startAt,
                endAt: variables.endAt,
                updatedAt: new Date(),
              }
            : trip,
        )
      })

      await queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTripById, variables.tripId] })
      await queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTrips] })

      toast.success(t('Trip details updated successfully'))
      navigate({ to: '/trips/$tripId/settings', params: { tripId: variables.tripId } })
    },
    onError: errorHandler,
  })

  const handleSubmit = form.handleSubmit(async values => {
    await saveTripDetails({
      tripId: tripId ?? '',
      name: values.name,
      destination: values.destination,
      startAt: values.period.startDate,
      endAt: values.period.endDate,
    })
  })

  return {
    tripSummary,
    form,
    handleSubmit,
    isLoading,
    isSaving,
    canSave: form.formState.isDirty && !isSaving,
  }
}
