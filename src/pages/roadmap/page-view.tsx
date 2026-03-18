import { PopoverClose, PopoverContent } from '@radix-ui/react-popover'
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  ClockIcon,
  EllipsisVerticalIcon,
  MapIcon,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
  SparklesIcon,
  Trash2Icon,
} from 'lucide-react'
import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Popover, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import type { AvgCost, RoadmapDayGroup, RoadmapItem } from '@/types/roadmap-types'
import type { useRoadmapPageModel } from './page-model'

const formatDateDisplay = (isoDate: string) => {
  const date = new Date(`${isoDate}T12:00:00`)
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const formatTimeFromDate = (isoDate: string) => {
  if (!isoDate.includes('T')) return ''
  return isoDate.split('T')[1].slice(0, 5)
}

export const RoadmapPageView = ({
  navigate,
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
}: ReturnType<typeof useRoadmapPageModel>) => {
  const { t } = useTranslation()

  if (isLoading) {
    return <RoadmapPageLoading navigate={navigate} />
  }

  const hasRoadmap = roadmap && roadmap.items && roadmap.items.length > 0

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Roadmap')}</h1>
        </div>

        {hasRoadmap && (
          <Button size="icon-sm" variant="ghost" onClick={openAddDrawer}>
            <PlusIcon className="size-5" />
          </Button>
        )}
      </header>

      {!hasRoadmap ? (
        <RoadmapEmpty onGenerate={generateRoadmap} isGenerating={isGenerating} onAddManually={openAddDrawer} />
      ) : (
        <main className="w-full flex-1 overflow-y-auto">
          <div className="px-4 py-4 flex flex-col gap-6">
            {groupedDays.map(day => (
              <DaySection key={day.date} day={day} onEdit={openEditDrawer} onDelete={deleteRoadmapItem} />
            ))}
          </div>
        </main>
      )}

      <ItemFormDrawer
        isOpen={isItemDrawerOpen}
        onOpenChange={setIsItemDrawerOpen}
        form={form}
        onSubmit={handleItemFormSubmit}
        isSubmitting={isSubmittingItem}
        isEditing={!!editingItem}
      />
    </div>
  )
}

const RoadmapEmpty = ({
  onGenerate,
  isGenerating,
  onAddManually,
}: {
  onGenerate: () => void
  isGenerating: boolean
  onAddManually: () => void
}) => {
  const { t } = useTranslation()

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-8">
      <div className="flex flex-col items-center gap-3">
        <div className="p-5 bg-secondary rounded-full">
          <MapIcon className="size-14 text-primary stroke-1" />
        </div>

        <h2 className="text-lg font-semibold text-center">{t('No roadmap yet')}</h2>

        <p className="text-sm text-muted-foreground text-center max-w-xs">
          {t('Generate a roadmap with AI or add places manually to start planning your trip.')}
        </p>
      </div>

      <div className="w-full max-w-xs flex flex-col gap-3">
        <Button size="lg" className="w-full gap-2" onClick={onGenerate} disabled={isGenerating}>
          {isGenerating ? <Spinner className="size-4" /> : <SparklesIcon className="size-4" />}

          <span>{isGenerating ? t('Generating...') : t('Generate with AI')}</span>
        </Button>

        <Button size="lg" variant="outline" className="w-full gap-2" onClick={onAddManually}>
          <PlusIcon className="size-4" />

          <span>{t('Add manually')}</span>
        </Button>
      </div>
    </div>
  )
}

const ItemFormDrawer = ({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  isSubmitting,
  isEditing,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  form: ReturnType<typeof useRoadmapPageModel>['form']
  onSubmit: () => void
  isSubmitting: boolean
  isEditing: boolean
}) => {
  const { t } = useTranslation()
  const {
    register,
    control,
    formState: { errors },
  } = form

  const dateId = useId()
  const nameId = useId()
  const timeId = useId()
  const addressId = useId()
  const descriptionId = useId()

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{isEditing ? t('Edit place') : t('Add place')}</DrawerTitle>
        </DrawerHeader>

        <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-y-auto">
          <FieldGroup className="px-4 pb-4 flex-1">
            <Field>
              <FieldLabel htmlFor={dateId}>{t('Date')}</FieldLabel>
              <Input id={dateId} type="date" {...register('date')} />
              <FieldError>{t(errors.date?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={nameId}>{t('Place name')}</FieldLabel>
              <Input id={nameId} type="text" placeholder={t('e.g. Cristo Redentor')} {...register('name')} />
              <FieldError>{t(errors.name?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={timeId}>{t('Time')}</FieldLabel>
              <Input id={timeId} type="time" {...register('time')} />
              <FieldError>{t(errors.time?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={addressId}>
                {t('Address')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Input id={addressId} type="text" placeholder={t('e.g. Av. Paulista, 1000')} {...register('address')} />
            </Field>

            <Field>
              <FieldLabel htmlFor={descriptionId}>
                {t('Description')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Input
                id={descriptionId}
                type="text"
                placeholder={t('Brief description of the place')}
                {...register('description')}
              />
            </Field>

            <Field>
              <FieldLabel>
                {t('Average cost')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>

              <Controller
                control={control}
                name="avgCost"
                render={({ field: { value, onChange } }) => <CostSelector value={value} onChange={onChange} />}
              />
            </Field>
          </FieldGroup>

          <DrawerFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <Spinner className="size-4" /> : isEditing ? t('Save') : t('Add')}
            </Button>

            <DrawerClose asChild>
              <Button type="button" variant="outline" className="w-full">
                {t('Cancel')}
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}

const costOptions: { value: AvgCost; label: string; activeClassName: string }[] = [
  {
    value: 'low',
    label: '$',
    activeClassName:
      'border-emerald-400 bg-emerald-100 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
  },
  {
    value: 'medium',
    label: '$$',
    activeClassName:
      'border-amber-400 bg-amber-100 text-amber-700 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-400',
  },
  {
    value: 'high',
    label: '$$$',
    activeClassName: 'border-red-400 bg-red-100 text-red-700 dark:border-red-600 dark:bg-red-950 dark:text-red-400',
  },
]

const CostSelector = ({
  value,
  onChange,
}: {
  value: string | undefined
  onChange: (value: AvgCost | undefined) => void
}) => {
  return (
    <div className="flex gap-2">
      {costOptions.map(option => (
        <button
          key={option.value}
          type="button"
          className={cn(
            'flex-1 py-2 rounded-md border text-sm font-semibold transition-all',
            value === option.value
              ? option.activeClassName
              : 'border-border bg-transparent text-muted-foreground hover:bg-accent',
          )}
          onClick={() => onChange(value === option.value ? undefined : option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

const DaySection = ({
  day,
  onEdit,
  onDelete,
}: {
  day: RoadmapDayGroup
  onEdit: (item: RoadmapItem) => void
  onDelete: (itemId: string) => void
}) => {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full">
          <CalendarDaysIcon className="size-3.5 shrink-0" />

          <span className="text-xs font-semibold">{formatDateDisplay(day.date)}</span>
        </div>

        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="flex flex-col gap-3">
        {day.items.map((item, index) => (
          <ItemCard
            key={item.id}
            item={item}
            index={index}
            onEdit={() => onEdit(item)}
            onDelete={() => onDelete(item.id)}
          />
        ))}
      </div>
    </section>
  )
}

const costConfig: Record<string, { label: string; className: string }> = {
  low: {
    label: '$',
    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
  },
  medium: {
    label: '$$',
    className: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  },
  high: {
    label: '$$$',
    className: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  },
}

const ItemCard = ({
  item,
  index,
  onEdit,
  onDelete,
}: {
  item: RoadmapItem
  index: number
  onEdit: () => void
  onDelete: () => void
}) => {
  const { t } = useTranslation()
  const cost = item.avgCost ? costConfig[item.avgCost] : undefined

  return (
    <div className="relative flex gap-3">
      <div className="flex flex-col items-center shrink-0">
        <div className="size-7 rounded-full bg-primary flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-primary-foreground">{index + 1}</span>
        </div>

        <div className="w-px flex-1 bg-border mt-1" />
      </div>

      <div className="flex-1 min-w-0 pb-1 mb-2">
        <div className="w-full bg-card rounded-2xl p-3 sm:p-4 flex flex-col gap-2 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug min-w-0 break-words flex-1">{item.name}</h3>

            <div className="flex items-center gap-1 shrink-0">
              {cost && (
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', cost.className)}>{cost.label}</span>
              )}

              <Popover>
                <PopoverTrigger asChild>
                  <button type="button" className="p-0.5 rounded hover:bg-accent">
                    <EllipsisVerticalIcon className="size-4 text-muted-foreground" />
                  </button>
                </PopoverTrigger>

                <PopoverContent align="end" className="bg-secondary rounded-md w-auto min-w-36">
                  <PopoverClose asChild>
                    <Item onClick={onEdit}>
                      <ItemMedia>
                        <PencilIcon className="size-4" />
                      </ItemMedia>

                      <ItemContent>
                        <ItemTitle>{t('Edit')}</ItemTitle>
                      </ItemContent>
                    </Item>
                  </PopoverClose>

                  <PopoverClose asChild>
                    <Item onClick={onDelete}>
                      <ItemMedia>
                        <Trash2Icon className="size-4 text-destructive" />
                      </ItemMedia>

                      <ItemContent>
                        <ItemTitle className="text-destructive">{t('Delete')}</ItemTitle>
                      </ItemContent>
                    </Item>
                  </PopoverClose>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
            <div className="flex items-center gap-1">
              <ClockIcon className="size-3 shrink-0" />
              <span className="text-xs">{formatTimeFromDate(item.date)}</span>
            </div>

            {item.address && (
              <div className="flex items-center gap-1 min-w-0">
                <MapPinIcon className="size-3 shrink-0" />
                <span className="text-xs truncate">{item.address}</span>
              </div>
            )}
          </div>

          {item.description && (
            <p className="text-xs text-muted-foreground leading-relaxed break-words">{item.description}</p>
          )}
        </div>
      </div>
    </div>
  )
}

const RoadmapPageLoading = ({ navigate }: { navigate: ReturnType<typeof useRoadmapPageModel>['navigate'] }) => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Roadmap')}</h1>
        </div>
      </header>

      <main className="w-full flex-1 overflow-y-auto">
        <div className="px-4 py-4 flex flex-col gap-6">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i.toString()} className="flex flex-col gap-3">
              <Skeleton className="h-7 w-36 rounded-full" />

              <div className="flex flex-col gap-3">
                {Array.from({ length: 2 }, (_, j) => (
                  <Skeleton key={j.toString()} className="h-28 w-full rounded-2xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
