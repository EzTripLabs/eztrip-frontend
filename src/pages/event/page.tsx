import {
  addEventParticipantsService,
  addEventService,
  deleteEventService,
  generateEventsService,
  getEventsService,
  removeEventParticipantService,
  updateEventService,
} from '@/services/event'
import { getTripByIdService } from '@/services/trips'
import { useEventPageModel } from './page-model'
import { EventPageView } from './page-view'

export const EventPage = () => {
  const props = useEventPageModel({
    getTripByIdService,
    getEventsService,
    generateEventsService,
    addEventService,
    updateEventService,
    deleteEventService,
    addEventParticipantsService,
    removeEventParticipantService,
  })

  return <EventPageView {...props} />
}
