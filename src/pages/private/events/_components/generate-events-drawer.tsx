import { parseISO } from 'date-fns'
import { SparklesIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { useTranslation } from 'react-i18next'
import { DateRangePicker } from '@/components/date-range-picker'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import { AI_EVENT_TYPES, type EventType, getEventTypeLabel } from '@/types/event-types'

const EVENTS_PER_DAY_OPTIONS = [1, 2, 3] as const

type GenerateEventsDrawerProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: { startAt: Date; endAt: Date; eventsPerDay: number; eventTypes: EventType[] }) => void
  isGenerating: boolean
  tripStartAt?: Date | string
  tripEndAt?: Date | string
}

const toCalendarDate = (date: Date | string | undefined): Date | undefined => {
  if (!date) {
    return undefined
  }
  if (date instanceof Date) {
    return date
  }
  return parseISO(date.split('T')[0])
}

export const GenerateEventsDrawer = ({
  isOpen,
  onOpenChange,
  onSubmit,
  isGenerating,
  tripStartAt,
  tripEndAt,
}: GenerateEventsDrawerProps) => {
  const { t } = useTranslation()

  const minDate = toCalendarDate(tripStartAt)
  const maxDate = toCalendarDate(tripEndAt)

  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [eventsPerDay, setEventsPerDay] = useState<number>(2)
  const [selectedTypes, setSelectedTypes] = useState<EventType[]>(['gastronomic', 'cultural'])
  const [dateError, setDateError] = useState<string>('')
  const [typesError, setTypesError] = useState<string>('')

  // Limpa erros e o range quando o drawer fecha — assim ao reabrir começa em branco.
  useEffect(() => {
    if (!isOpen) {
      setDateRange(undefined)
      setDateError('')
      setTypesError('')
    }
  }, [isOpen])

  const toggleType = (type: EventType) => {
    setTypesError('')
    setSelectedTypes(prev => (prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]))
  }

  const handleSubmit = () => {
    let hasError = false

    if (!dateRange?.from || !dateRange?.to) {
      setDateError('Date range is required')
      hasError = true
    } else {
      setDateError('')
    }

    if (selectedTypes.length === 0) {
      setTypesError('Select at least one event type')
      hasError = true
    } else {
      setTypesError('')
    }

    if (hasError || !dateRange?.from || !dateRange?.to) {
      return
    }

    onSubmit({ startAt: dateRange.from, endAt: dateRange.to, eventsPerDay, eventTypes: selectedTypes })
  }

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="items-center gap-2">
          <DrawerTitle className="flex items-center gap-2">
            <SparklesIcon className="size-5" />
            {t('Generate events with AI')}
          </DrawerTitle>

          <DrawerDescription className="text-xs text-muted-foreground">
            {t('Choose the date range, how many events per day and the types of experience you want.')}
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col flex-1 overflow-y-auto">
          <FieldGroup className="px-4 pb-4 flex-1">
            <Field>
              <FieldLabel>{t('Period')}</FieldLabel>
              <DateRangePicker
                placeholder={t('Select a date range')}
                selected={dateRange}
                minDate={minDate}
                maxDate={maxDate}
                onChange={range => {
                  setDateError('')
                  setDateRange(range)
                }}
              />
              {dateError && <FieldError>{t(dateError)}</FieldError>}
            </Field>

            <Field>
              <FieldLabel>{t('Events per day')}</FieldLabel>
              <div className="flex gap-2">
                {EVENTS_PER_DAY_OPTIONS.map(option => (
                  <button
                    key={option}
                    type="button"
                    className={cn(
                      'flex-1 py-2 rounded-md border text-sm font-semibold transition-all',
                      eventsPerDay === option
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-transparent text-muted-foreground hover:bg-accent',
                    )}
                    onClick={() => setEventsPerDay(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </Field>

            <Field>
              <FieldLabel>{t('Event types')}</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {AI_EVENT_TYPES.map(type => {
                  const isSelected = selectedTypes.includes(type)
                  return (
                    <button
                      key={type}
                      type="button"
                      className={cn(
                        'px-3 py-1.5 rounded-full border text-sm font-medium transition-all',
                        isSelected
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-transparent text-muted-foreground hover:bg-accent',
                      )}
                      onClick={() => toggleType(type)}
                    >
                      {t(getEventTypeLabel(type))}
                    </button>
                  )
                })}
              </div>

              {typesError && <FieldError>{t(typesError)}</FieldError>}
            </Field>
          </FieldGroup>
        </div>

        <DrawerFooter>
          <Button type="button" className="w-full" disabled={isGenerating} onClick={handleSubmit}>
            {isGenerating ? <Spinner className="size-5" /> : <SparklesIcon className="size-5" />}
            {isGenerating ? t('Generating...') : t('Generate')}
          </Button>

          <DrawerClose asChild>
            <Button type="button" variant="outline" className="w-full" disabled={isGenerating}>
              {t('Cancel')}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
