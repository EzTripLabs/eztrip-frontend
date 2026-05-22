import { add } from 'date-fns'
import { ChevronDownIcon } from 'lucide-react'
import React from 'react'
import type { DateRange } from 'react-day-picker'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'

type DateRangePickerProps = {
  placeholder?: string
  selected: DateRange | undefined
  onChange: (dateRange: DateRange | undefined) => void
}

export function DateRangePicker({ placeholder, selected, onChange }: DateRangePickerProps) {
  const { formatDate } = useFormatDate()
  const [open, setOpen] = React.useState(false)

  const now = new Date()

  const getFormattedDate = () => {
    const format = (date: Date) => formatDate(date, 'PP')

    if (!selected?.from || !selected?.to) {
      return ''
    }

    if (selected.from.toISOString() === selected.to.toISOString()) {
      return `${format(selected.from)}`
    }

    return `${format(selected.from)} - ${format(selected.to)}`
  }

  const hasDateSelected = selected?.from && selected?.to

  return (
    <div className="flex flex-col gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between font-normal"
            data-testid="date-range-picker-trigger"
          >
            <span className={cn('text-base md:text-sm', hasDateSelected ? 'text-foreground' : 'text-muted-foreground')}>
              {hasDateSelected ? getFormattedDate() : placeholder}
            </span>
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="range"
            captionLayout="dropdown"
            endMonth={add(now, { years: 100 })}
            defaultMonth={selected?.from}
            selected={selected}
            onSelect={onChange}
            className="rounded-lg border shadow-sm"
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
