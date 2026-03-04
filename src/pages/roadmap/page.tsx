import { generateRoadmapService, getRoadmapService } from '@/services/roadmap'
import { useRoadmapPageModel } from './page-model'
import { RoadmapPageView } from './page-view'

export const RoadmapPage = () => {
  const props = useRoadmapPageModel({ getRoadmapService, generateRoadmapService })

  return <RoadmapPageView {...props} />
}
