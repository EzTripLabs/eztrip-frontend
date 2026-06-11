import { useParams } from '@tanstack/react-router'
import { addEventService, getEventByIdService, updateEventService } from '@/services/event'
import { getTripByIdService } from '@/services/trips'
import { useEventFormPageModel } from './page-model'
import { EventFormPageView } from './page-view'

export const AddEventPage = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId/events/add' })

  const props = useEventFormPageModel({
    tripId,
    getTripByIdService,
    getEventByIdService,
    addEventService,
    updateEventService,
  })

  return <EventFormPageView {...props} />
}

export const EditEventPage = () => {
  const { tripId, eventId } = useParams({ from: '/private/trips/$tripId/events/$eventId/edit' })

  const props = useEventFormPageModel({
    tripId,
    eventId,
    getTripByIdService,
    getEventByIdService,
    addEventService,
    updateEventService,
  })

  return <EventFormPageView {...props} />
}
