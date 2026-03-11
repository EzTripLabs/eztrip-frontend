import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import type {
  AddRoadmapItemService,
  DeleteRoadmapItemService,
  GenerateRoadmapService,
  GetRoadmapService,
  UpdateRoadmapItemService,
} from '@/services/roadmap'
import { QueryKeys } from '@/types/query-keys'
import type { AvgCost, RoadmapDayGroup, RoadmapItem } from '@/types/roadmap-types'
import { useErrorHandler } from '@/utils/use-error-handler'

type UseRoadmapPageModelProps = {
  getRoadmapService: GetRoadmapService
  generateRoadmapService: GenerateRoadmapService
  addRoadmapItemService: AddRoadmapItemService
  updateRoadmapItemService: UpdateRoadmapItemService
  deleteRoadmapItemService: DeleteRoadmapItemService
}

const groupItemsByDate = (items: { date: string }[]): RoadmapDayGroup[] => {
  const groups = new Map<string, RoadmapDayGroup>()

  for (const item of items) {
    const dateKey = item.date.split('T')[0]
    const existing = groups.get(dateKey)

    if (existing) {
      existing.items.push(item as RoadmapDayGroup['items'][number])
    } else {
      groups.set(dateKey, { date: dateKey, items: [item as RoadmapDayGroup['items'][number]] })
    }
  }

  return [...groups.values()].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

const roadmapItemFormSchema = z.object({
  date: z.string().min(1, { message: 'Data é obrigatória' }),
  name: z.string().min(2, { message: 'Nome deve ter pelo menos 2 caracteres' }).max(255),
  expectedTime: z.string().min(1, { message: 'Horário esperado é obrigatório' }),
  address: z.string().max(255).optional().or(z.literal('')),
  description: z.string().max(500).optional().or(z.literal('')),
  avgCost: z.enum(['low', 'medium', 'high']).optional(),
})

export type RoadmapItemFormValues = z.infer<typeof roadmapItemFormSchema>

export const useRoadmapPageModel = ({
  getRoadmapService,
  generateRoadmapService,
  addRoadmapItemService,
  updateRoadmapItemService,
  deleteRoadmapItemService,
}: UseRoadmapPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/roadmap' })
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()

  const [isItemDrawerOpen, setIsItemDrawerOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<RoadmapItem | null>(null)

  const { data: roadmap, isLoading } = useQuery({
    queryKey: [QueryKeys.GetRoadmap, tripId],
    queryFn: ({ signal }) => getRoadmapService(tripId, signal),
  })

  const { mutate: generateRoadmap, isPending: isGenerating } = useMutation({
    mutationFn: () => generateRoadmapService(tripId),
    onSuccess(data) {
      queryClient.setQueryData([QueryKeys.GetRoadmap, tripId], data)
      toast.success(t('Roteiro gerado com sucesso'))
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const form = useForm<RoadmapItemFormValues>({
    resolver: zodResolver(roadmapItemFormSchema),
    mode: 'onTouched',
    defaultValues: {
      date: '',
      name: '',
      expectedTime: '',
      address: '',
      description: '',
      avgCost: undefined,
    },
  })

  const buildRequestBody = (values: RoadmapItemFormValues) => ({
    date: values.date,
    name: values.name,
    expectedTime: values.expectedTime,
    address: values.address || undefined,
    description: values.description || undefined,
    avgCost: values.avgCost as AvgCost | undefined,
  })

  const { mutate: addRoadmapItem, isPending: isAddingItem } = useMutation({
    mutationFn: (values: RoadmapItemFormValues) => addRoadmapItemService(tripId, buildRequestBody(values)),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetRoadmap, tripId] })
      toast.success(t('Local adicionado ao Roteiro com sucesso'))
      form.reset()
      setIsItemDrawerOpen(false)
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const { mutate: updateRoadmapItem, isPending: isUpdatingItem } = useMutation({
    mutationFn: (values: RoadmapItemFormValues) => {
      if (!editingItem) throw new Error('No item selected for editing')
      return updateRoadmapItemService(tripId, editingItem.id, buildRequestBody(values))
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetRoadmap, tripId] })
      toast.success(t('Local atualizado com sucesso'))
      form.reset()
      setEditingItem(null)
      setIsItemDrawerOpen(false)
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const { mutate: deleteRoadmapItem } = useMutation({
    mutationFn: (itemId: string) => deleteRoadmapItemService(tripId, itemId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetRoadmap, tripId] })
      toast.success(t('Local removido do Roteiro'))
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const openAddDrawer = () => {
    setEditingItem(null)
    form.reset({ date: '', name: '', expectedTime: '', address: '', description: '', avgCost: undefined })
    setIsItemDrawerOpen(true)
  }

  const openEditDrawer = (item: RoadmapItem) => {
    setEditingItem(item)
    form.reset({
      date: item.date.split('T')[0],
      name: item.name,
      expectedTime: item.expectedTime.slice(0, 5),
      address: item.address ?? '',
      description: item.description ?? '',
      avgCost: item.avgCost ?? undefined,
    })
    setIsItemDrawerOpen(true)
  }

  const handleItemFormSubmit = form.handleSubmit(values => {
    if (editingItem) {
      updateRoadmapItem(values)
    } else {
      addRoadmapItem(values)
    }
  })

  const isSubmittingItem = isAddingItem || isUpdatingItem

  const groupedDays = roadmap?.items ? groupItemsByDate(roadmap.items) : []

  return {
    navigate,
    tripId,
    roadmap,
    isLoading,
    groupedDays,
    generateRoadmap,
    isGenerating,
    isItemDrawerOpen,
    setIsItemDrawerOpen,
    editingItem,
    openAddDrawer,
    openEditDrawer,
    deleteRoadmapItem,
    form,
    handleItemFormSubmit,
    isSubmittingItem,
  }
}
