import type { useTripPageModel } from './page-model'

export const TripPageView = ({ tripId }: ReturnType<typeof useTripPageModel>) => {
  return (
    <div>
      <div>
        <p>Exibindo o ID da viagem que peguei no path param</p>
        <p>
          <strong>{tripId}</strong>
        </p>
      </div>
    </div>
  )
}
