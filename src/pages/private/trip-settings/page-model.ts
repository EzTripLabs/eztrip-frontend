import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { DeleteTripService, GetTripByIdService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'

type UseTripSettingsPageModelProps = {
  getTripByIdService: GetTripByIdService
  deleteTripService: DeleteTripService
}

export const useTripSettingsPageModel = ({ getTripByIdService, deleteTripService }: UseTripSettingsPageModelProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { tripId } = useParams({ from: '/private/trips/$tripId/settings' })
  const { isAdmin } = usePermissions({ tripId: tripId ?? '' })

  const queryClient = useQueryClient()

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const { data: tripSummary } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId ?? '', signal),
    enabled: !!tripId,
  })

  const { mutateAsync: deleteTrip, isPending: isDeletingTrip } = useMutation({
    mutationFn: () => deleteTripService(tripId ?? ''),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTrips] })

      queryClient.removeQueries({ queryKey: [QueryKeys.GetTripById, tripId], exact: true })

      toast.success(t('Trip deleted successfully'))

      setIsDeleteDialogOpen(false)

      navigate({ to: '/trips' })
    },
  })

  return {
    tripId: tripId ?? '',
    isAdmin,
    tripSummary,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isDeletingTrip,
    deleteTrip,
  }
}
