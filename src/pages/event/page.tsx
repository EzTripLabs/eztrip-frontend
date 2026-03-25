import {
  addEventItemService,
  addEventParticipantsService,
  deleteEventItemService,
  generateEventService,
  getEventService,
  removeEventParticipantService,
  updateEventItemService,
} from '@/services/event'
import { getTripByIdService } from '@/services/trips'
import { useEventPageModel } from './page-model'
import { EventPageView } from './page-view'

export const EventPage = () => {
  const props = useEventPageModel({
    getTripByIdService,
    getEventService,
    generateEventService,
    addEventItemService,
    updateEventItemService,
    deleteEventItemService,
    addEventParticipantsService,
    removeEventParticipantService,
  })

  return <EventPageView {...props} />
}
