import {
  addEventParticipantsService,
  deleteEventService,
  generateEventsService,
  getEventsService,
  removeEventParticipantService,
} from '@/services/event'
import { getTripByIdService } from '@/services/trips'
import { useEventsPageModel } from './page-model'
import { EventsPageView } from './page-view'

export const EventsPage = () => {
  const props = useEventsPageModel({
    getTripByIdService,
    getEventsService,
    generateEventsService,
    deleteEventService,
    addEventParticipantsService,
    removeEventParticipantService,
  })

  return <EventsPageView {...props} />
}
