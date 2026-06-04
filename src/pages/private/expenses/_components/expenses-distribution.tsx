import { ChartBarIcon, ChevronDown, CircleDollarSignIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { cn } from '@/lib/utils'
import { CATEGORY_ICONS } from '@/utils/category-icons'

const categoryColors: Record<string, string> = {
  Food: 'oklch(0.72 0.18 140)',
  Transport: 'oklch(0.65 0.22 265)',
  Accommodation: 'oklch(0.68 0.20 50)',
  Shopping: 'oklch(0.62 0.22 10)',
  Entertainment: 'oklch(0.70 0.20 310)',
  Flight: 'oklch(0.72 0.18 220)',
  Tour: 'oklch(0.67 0.20 35)',
  Health: 'oklch(0.65 0.25 10)',
  Insurance: 'oklch(0.70 0.15 160)',
  Communication: 'oklch(0.60 0.20 240)',
  Fuel: 'oklch(0.68 0.22 80)',
  Gifts: 'oklch(0.75 0.20 30)',
  Other: 'oklch(0.66 0.18 200)',
}

const fallbackColor = 'oklch(0.66 0.18 200)'

type ExpensesDistributionProps = {
  categoryTotals: Record<string, number>
  totalAmount: number
  currency: string
}

export const ExpensesDistribution = ({ categoryTotals, totalAmount, currency }: ExpensesDistributionProps) => {
  const { t } = useTranslation()

  const formatCurrency = useFormatCurrency()

  const [isExpanded, setIsExpanded] = useState(true)

  const entries = Object.entries(categoryTotals)
  // const segments = entries.map(([category, amount]) => ({
  //   key: category,
  //   value: amount,
  //   color: categoryColors[category] ?? fallbackColor,
  // }))

  return (
    <div className="group w-full flex flex-col p-4 bg-card rounded-lg border">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-secondary rounded-full shrink-0">
          <ChartBarIcon className="size-6 text-primary" />
        </div>
        <span className="text-base font-medium mr-auto">{t('Expense distribution')}</span>

        <Button type="button" variant="ghost" size="icon-lg" onClick={() => setIsExpanded(prev => !prev)}>
          <ChevronDown className={cn('transition-transform', isExpanded && 'rotate-180')} />
        </Button>
      </div>

      {isExpanded && <Separator className="my-4" />}

      <div
        className={cn(
          'flex-1 min-w-0 grid grid-cols-[auto_1fr_auto] gap-3',
          isExpanded ? 'h-auto' : 'max-h-0 overflow-hidden',
        )}
      >
        {entries.map(([category, amount]) => {
          const Icon = CATEGORY_ICONS[category]?.icon ?? CircleDollarSignIcon
          const color = categoryColors[category] ?? fallbackColor
          const percent = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0

          return (
            <div key={category} className="w-full col-span-3 grid grid-cols-subgrid items-center">
              <div className="p-3 bg-secondary rounded-full shrink-0">
                <Icon className="size-5 shrink-0" style={{ color }} />
              </div>

              <div className="py-1 h-full flex flex-col justify-between gap-1">
                <span className="text-sm truncate">{t(CATEGORY_ICONS[category]?.label ?? category)}</span>

                <Progress value={percent} className="h-1.5" indicatorColor={color} />
              </div>

              <div className="flex flex-col gap-1 items-end">
                <span className="text-sm font-semibold shrink-0">{percent}%</span>

                <span className="text-xs text-muted-foreground shrink-0">{formatCurrency(amount, currency)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
