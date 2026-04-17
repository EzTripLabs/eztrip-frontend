import { useParams } from '@tanstack/react-router'
import { PermissionGuard } from '@/components/permission-guard'
import { RouteFeedbackLayout } from '@/components/route-feedback-layout'

export const TripDetailsSettingsPage = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId/settings/details' })

  return (
    <PermissionGuard
      tripId={tripId}
      redirectOptions={{
        to: '/trips/$tripId/settings',
        params: { tripId },
      }}
    >
      <RouteFeedbackLayout
        title="Trip details"
        description="This screen will handle name, destination and date editing in the next step."
        action="Back to trip"
      />
    </PermissionGuard>
  )
}
