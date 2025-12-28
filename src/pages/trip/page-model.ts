import { useParams } from '@tanstack/react-router'

export const useTripPageModel = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId' })
  return { tripId }
}
