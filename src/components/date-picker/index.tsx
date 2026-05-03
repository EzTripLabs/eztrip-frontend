import { add } from 'date-fns'
import { CalendarDaysIcon, ChevronDownIcon } from 'lucide-react'
import { useState } from 'react'
import type { Matcher } from 'react-day-picker'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useFormatDate } from '@/hooks/helpers/use-format-date'

type DatePickerProps = {
  placeholder?: string
  value: Date | undefined
  minDate?: Date
  maxDate?: Date
  onChange: (dateRange: Date | undefined) => void
}

export function DatePicker({ placeholder, value, minDate, maxDate, onChange }: DatePickerProps) {
  const { formatDate } = useFormatDate()

  const [open, setOpen] = useState(false)

  const now = new Date()
  const disabledDates: Matcher[] = []

  if (minDate) {
    disabledDates.push({ before: minDate })
  }

  if (maxDate) {
    disabledDates.push({ after: maxDate })
  }

  return (
    <div className="flex flex-col gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start font-normal"
            data-testid="date-range-picker-trigger"
          >
            <CalendarDaysIcon className="size-4 shrink-0" />

            {!value && <span className="text-base text-muted-foreground">{placeholder}</span>}

            <span>{value && formatDate(value, 'P')}</span>

            <ChevronDownIcon className="ml-auto size-5 shrink-0" />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            captionLayout="dropdown"
            endMonth={add(now, { years: 100 })}
            disabled={disabledDates.length > 0 ? disabledDates : undefined}
            defaultMonth={value ?? minDate}
            selected={value}
            onSelect={onChange}
            className="rounded-lg border shadow-sm"
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
