import {
  addEventParticipantsService,
  deleteEventService,
  getEventByIdService,
  removeEventParticipantService,
} from '@/services/event'
import { getTripByIdService } from '@/services/trips'
import { useEventDetailPageModel } from './page-model'
import { EventDetailPageView } from './page-view'

export const EventDetailPage = () => {
  const props = useEventDetailPageModel({
    getTripByIdService,
    getEventByIdService,
    deleteEventService,
    addEventParticipantsService,
    removeEventParticipantService,
  })

  return <EventDetailPageView {...props} />
}
