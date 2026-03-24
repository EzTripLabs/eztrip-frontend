import {
  addEventItemService,
  addEventParticipantsService,
  deleteEventItemService,
  generateEventService,
  getEventService,
  removeEventParticipantService,
  updateEventItemService,
} from '@/services/event'
import { useEventPageModel } from './page-model'
import { EventPageView } from './page-view'

export const EventPage = () => {
  const props = useEventPageModel({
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
