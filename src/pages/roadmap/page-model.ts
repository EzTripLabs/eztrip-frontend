import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import type { GenerateRoadmapService, GetRoadmapService } from '@/services/roadmap'
import { QueryKeys } from '@/types/query-keys'
import { useErrorHandler } from '@/utils/use-error-handler'

type UseRoadmapPageModelProps = {
  getRoadmapService: GetRoadmapService
  generateRoadmapService: GenerateRoadmapService
}

const parseDate = (dateStr: string) => {
  const [day, month, year] = dateStr.split('/')
  return new Date(Number(year), Number(month) - 1, Number(day))
}

export const useRoadmapPageModel = ({ getRoadmapService, generateRoadmapService }: UseRoadmapPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/roadmap' })
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()

  const { data: roadmap, isLoading } = useQuery({
    queryKey: [QueryKeys.GetRoadmap, tripId],
    queryFn: ({ signal }) => getRoadmapService(tripId, signal),
  })

  const { mutate: generateRoadmap, isPending: isGenerating } = useMutation({
    mutationFn: () => generateRoadmapService(tripId),
    onSuccess(data) {
      queryClient.setQueryData([QueryKeys.GetRoadmap, tripId], data)
      toast.success(t('Roadmap generated successfully'))
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const sortedDays = roadmap?.content.data
    ? [...roadmap.content.data].sort((a, b) => parseDate(a.date).getTime() - parseDate(b.date).getTime())
    : []

  return {
    navigate,
    tripId,
    roadmap,
    isLoading,
    sortedDays,
    generateRoadmap,
    isGenerating,
  }
}
