import {
  addRoadmapItemService,
  deleteRoadmapItemService,
  generateRoadmapService,
  getRoadmapService,
  updateRoadmapItemService,
} from '@/services/roadmap'
import { useRoadmapPageModel } from './page-model'
import { RoadmapPageView } from './page-view'

export const RoadmapPage = () => {
  const props = useRoadmapPageModel({
    getRoadmapService,
    generateRoadmapService,
    addRoadmapItemService,
    updateRoadmapItemService,
    deleteRoadmapItemService,
  })

  return <RoadmapPageView {...props} />
}
