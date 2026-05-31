import {
  addEventParticipantsService,
  deleteEventService,
  getEventByIdService,
  removeEventParticipantService,
  updateEventService,
} from '@/services/event'
import { getTripByIdService } from '@/services/trips'
import { useEventDetailPageModel } from './page-model'
import { EventDetailPageView } from './page-view'

export const EventDetailPage = () => {
  const props = useEventDetailPageModel({
    getTripByIdService,
    getEventByIdService,
    updateEventService,
    deleteEventService,
    addEventParticipantsService,
    removeEventParticipantService,
  })

  return <EventDetailPageView {...props} />
}
