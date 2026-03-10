import {
  ArrowLeftIcon,
  BusIcon,
  CheckIcon,
  CircleDollarSignIcon,
  HomeIcon,
  PencilIcon,
  PlusIcon,
  ReceiptTextIcon,
  ShoppingBagIcon,
  Trash2Icon,
  UsersIcon,
  UtensilsIcon,
} from 'lucide-react'
import type React from 'react'
import { useId, useMemo } from 'react'
import { Controller, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Label, Pie, PieChart } from 'recharts'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { type ChartConfig, ChartContainer } from '@/components/ui/chart'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import type { ExpenseSummary } from '@/types/expense-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { useFormatDate } from '@/utils/use-format-date'
import type { useExpensesPageModel } from './page-model'

const categoryIcons: Record<string, React.ElementType> = {
  Transport: BusIcon,
  Food: UtensilsIcon,
  Accommodation: HomeIcon,
  Shopping: ShoppingBagIcon,
}

const categoryLabels: Record<string, string> = {
  Transport: 'Transport',
  Food: 'Food',
  Accommodation: 'Accommodation',
  Shopping: 'Shopping',
}

const categoryColors: Record<string, string> = {
  Transport: 'var(--chart-1)',
  Food: 'var(--chart-2)',
  Accommodation: 'var(--chart-3)',
  Shopping: 'var(--chart-4)',
}

const fallbackColor = 'var(--chart-5)'

const EXPENSE_CATEGORIES = [
  { value: 'Food', label: 'Food' },
  { value: 'Transport', label: 'Transport' },
  { value: 'Accommodation', label: 'Accommodation' },
  { value: 'Shopping', label: 'Shopping' },
  { value: 'Entertainment', label: 'Entertainment' },
  { value: 'Other', label: 'Other' },
]

const categoryPlaceholders: Record<string, { title: string; description: string }> = {
  Food: { title: 'e.g. Grocery store', description: 'e.g. Chocolate, fruits, water' },
  Transport: { title: 'e.g. Uber ride', description: 'e.g. Airport to hotel' },
  Accommodation: { title: 'e.g. Hotel booking', description: 'e.g. 3 nights at downtown hotel' },
  Shopping: { title: 'e.g. Souvenir shop', description: 'e.g. T-shirts, magnets' },
  Entertainment: { title: 'e.g. Museum tickets', description: 'e.g. Entry for 4 people' },
  Other: { title: 'e.g. Travel insurance', description: 'e.g. Coverage for the trip' },
}

const defaultPlaceholder = { title: 'e.g. Grocery store', description: 'e.g. Chocolate, fruits, water' }

const CURRENCIES = [
  { value: 'BRL', label: 'BRL' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
]

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
  }).format(amount)
}

export const ExpensesPageView = (props: ReturnType<typeof useExpensesPageModel>) => {
  if (props.isAddingExpense) {
    return <ExpenseFormView {...props} />
  }

  return <ExpensesListView {...props} />
}

const ExpensesListView = ({
  navigate,
  isExpensesLoading,
  expenses,
  filter,
  setFilter,
  totalAmount,
  currency,
  categoryTotals,
  openAddExpense,
  expenseToDelete,
  setExpenseToDelete,
  handleDeleteExpense,
  isDeletingExpense,
  openEditExpense,
  selectedExpense,
  setSelectedExpenseId,
  participants,
}: ReturnType<typeof useExpensesPageModel>) => {
  const { t } = useTranslation()

  if (isExpensesLoading) {
    return <ExpensesPageLoading navigate={navigate} />
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center border-b border-border">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Expenses')}</h1>
        </div>
      </header>

      {expenses.length === 0 && filter === 'all' ? (
        <main className="flex-1 w-full p-4 flex flex-col items-center justify-center gap-5">
          <div className="size-[220px] flex items-center justify-center bg-muted rounded-full">
            <ReceiptTextIcon className="size-[110px] text-muted-foreground stroke-1 shrink-0" />
          </div>

          <p className="text-base text-muted-foreground text-center">{t('No expenses registered yet')}</p>

          <Button type="button" className="w-75" onClick={openAddExpense}>
            <PlusIcon className="size-5" />
            {t('Add expense')}
          </Button>
        </main>
      ) : (
        <main className="flex-1 w-full flex flex-col overflow-y-hidden">
          <section className="w-full p-4 flex flex-col gap-4">
            <ExpensesDonutChart categoryTotals={categoryTotals} totalAmount={totalAmount} currency={currency} />
          </section>

          <section className="flex-1 w-full px-4 flex flex-col gap-3 overflow-y-auto">
            <div className="flex items-center gap-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                className="rounded-full"
                onClick={() => setFilter('all')}
              >
                {t('All expenses')}
              </Button>

              <Button
                variant={filter === 'mine' ? 'default' : 'outline'}
                size="sm"
                className="rounded-full"
                onClick={() => setFilter('mine')}
              >
                {t('My expenses')}
              </Button>
            </div>

            <div className="flex flex-col gap-2 pb-2">
              {expenses.length === 0 ? (
                <p className="py-8 text-sm text-muted-foreground text-center">{t('No expenses found')}</p>
              ) : (
                expenses.map(expense => (
                  <ExpenseItem key={expense.id} expense={expense} onClick={() => setSelectedExpenseId(expense.id)} />
                ))
              )}
            </div>
          </section>

          <section className="w-full p-4">
            <Button type="button" className="w-full" onClick={openAddExpense}>
              <PlusIcon className="size-5" />
              {t('Add expense')}
            </Button>
          </section>
        </main>
      )}

      <ExpenseDetailDialog
        expense={selectedExpense}
        participants={participants}
        onClose={() => setSelectedExpenseId(null)}
        onEdit={() => {
          if (selectedExpense) {
            setSelectedExpenseId(null)
            openEditExpense(selectedExpense.id)
          }
        }}
        onDelete={() => {
          if (selectedExpense) {
            setSelectedExpenseId(null)
            setExpenseToDelete(selectedExpense.id)
          }
        }}
      />

      <Dialog open={expenseToDelete !== null} onOpenChange={open => !open && setExpenseToDelete(null)}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{t('Delete expense')}</DialogTitle>
            <DialogDescription>
              {t('Are you sure you want to delete this expense? This action cannot be undone.')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExpenseToDelete(null)} disabled={isDeletingExpense}>
              {t('Cancel')}
            </Button>
            <Button variant="destructive" onClick={handleDeleteExpense} disabled={isDeletingExpense}>
              {t('Delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

const ExpenseFormView = ({
  closeAddExpense,
  register,
  control,
  errors,
  handleSubmitExpense,
  isCreatingExpense,
  isUpdatingExpense,
  editingExpenseId,
  participants,
  selectedParticipantIds,
  toggleParticipant,
}: ReturnType<typeof useExpensesPageModel>) => {
  const { t } = useTranslation()

  const titleId = useId()
  const descriptionId = useId()
  const amountId = useId()

  const selectedCategory = useWatch({ control, name: 'category' })
  const placeholders = categoryPlaceholders[selectedCategory] ?? defaultPlaceholder

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center border-b border-border">
        <div className="flex items-center gap-1">
          <button type="button" onClick={closeAddExpense}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t(editingExpenseId ? 'Edit Expense' : 'Add Expense')}</h1>
        </div>
      </header>

      <form className="flex-1 w-full flex flex-col overflow-y-hidden" onSubmit={handleSubmitExpense}>
        <main className="flex-1 w-full p-4 flex flex-col gap-1 overflow-y-auto">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={titleId}>{t('Title')}</FieldLabel>
              <Input id={titleId} placeholder={t(placeholders.title)} {...register('title')} />
              <FieldError>{t(errors.title?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={descriptionId}>{t('Description')}</FieldLabel>
              <Input id={descriptionId} placeholder={t(placeholders.description)} {...register('description')} />
              <FieldError>{t(errors.description?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel>{t('Category')}</FieldLabel>
              <Controller
                control={control}
                name="category"
                render={({ field: { onChange, value } }) => (
                  <Select value={value} onValueChange={onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('Select a category')} />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPENSE_CATEGORIES.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {t(cat.label)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError>{t(errors.category?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={amountId}>{t('Amount')}</FieldLabel>
              <Controller
                control={control}
                name="totalAmount"
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <Input
                    id={amountId}
                    ref={ref}
                    inputMode="decimal"
                    placeholder="150,00"
                    value={value ?? ''}
                    onChange={e => {
                      const raw = e.target.value.replace(/[^0-9.,]/g, '').replace(/^0+(?=\d)/, '')
                      onChange(raw)
                    }}
                    onBlur={() => {
                      onBlur()
                      const num = Number(String(value).replace(',', '.'))
                      if (!Number.isNaN(num) && num > 0) {
                        onChange(num.toFixed(2).replace('.', ','))
                      }
                    }}
                  />
                )}
              />
              <FieldError>{t(errors.totalAmount?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel>{t('Currency')}</FieldLabel>
              <Controller
                control={control}
                name="currency"
                render={({ field: { onChange, value } }) => (
                  <Select value={value} onValueChange={onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map(cur => (
                        <SelectItem key={cur.value} value={cur.value}>
                          {cur.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field>
              <FieldLabel>{t('Participants')}</FieldLabel>

              <div className="flex flex-col gap-1">
                {participants.map(participant => (
                  <ParticipantToggle
                    key={participant.userId}
                    participant={participant}
                    isSelected={selectedParticipantIds.includes(participant.userId)}
                    onToggle={() => toggleParticipant(participant.userId)}
                  />
                ))}
              </div>

              <FieldError>{t(errors.participantIds?.message ?? '')}</FieldError>
            </Field>
          </FieldGroup>
        </main>

        <section className="w-full p-4">
          <Button type="submit" className="w-full" disabled={isCreatingExpense || isUpdatingExpense}>
            {t(editingExpenseId ? 'Save' : 'Add')}
          </Button>
        </section>
      </form>
    </div>
  )
}

const ParticipantToggle = ({
  participant,
  isSelected,
  onToggle,
}: {
  participant: ParticipantSummary
  isSelected: boolean
  onToggle: () => void
}) => {
  return (
    <button
      type="button"
      className="w-full p-2 flex items-center gap-3 rounded-lg hover:bg-secondary/50 transition-colors"
      onClick={onToggle}
    >
      <div
        className={`size-5 rounded-sm border-2 flex items-center justify-center shrink-0 transition-colors ${
          isSelected ? 'bg-primary border-primary' : 'border-muted-foreground'
        }`}
      >
        {isSelected && <CheckIcon className="size-3.5 text-primary-foreground" />}
      </div>

      <Avatar className="size-8 text-xs">
        <AvatarImage src={resolveMediaUrl(participant.avatar.url)} alt={participant.name} />
        <AvatarFallback style={{ backgroundColor: participant.avatar.color }}>
          {participant.avatar.initials}
        </AvatarFallback>
      </Avatar>

      <span className="text-sm">{participant.name}</span>
    </button>
  )
}

const ExpensesDonutChart = ({
  categoryTotals,
  totalAmount,
  currency,
}: {
  categoryTotals: Record<string, number>
  totalAmount: number
  currency: string
}) => {
  const { t } = useTranslation()

  const { chartData, chartConfig } = useMemo(() => {
    const entries = Object.entries(categoryTotals)
    let colorIndex = 0

    const data = entries.map(([category, amount]) => ({
      category,
      amount,
      fill: categoryColors[category] ?? `var(--chart-${(colorIndex++ % 5) + 1})`,
    }))

    const config: ChartConfig = entries.reduce<ChartConfig>((acc, [category]) => {
      acc[category] = {
        label: categoryLabels[category] ?? category,
        color: categoryColors[category] ?? fallbackColor,
      }
      return acc
    }, {})

    return { chartData: data, chartConfig: config }
  }, [categoryTotals])

  return (
    <div className="w-full bg-card rounded-lg p-4">
      <span className="text-sm text-muted-foreground">{t('Total trip expense')}</span>

      <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-50">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="amount"
            nameKey="category"
            innerRadius={60}
            outerRadius={80}
            strokeWidth={2}
            stroke="var(--background)"
          >
            <Label
              content={({ viewBox }) => {
                if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 8} className="fill-foreground text-lg font-bold">
                        {formatCurrency(totalAmount, currency)}
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 12} className="fill-muted-foreground text-xs">
                        {t('Total')}
                      </tspan>
                    </text>
                  )
                }
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {Object.entries(categoryTotals).map(([category]) => (
          <div key={category} className="flex items-center gap-1.5">
            <div
              className="size-2.5 rounded-full"
              style={{ backgroundColor: categoryColors[category] ?? fallbackColor }}
            />
            <span className="text-xs text-muted-foreground">{t(categoryLabels[category] ?? category)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const ExpenseItem = ({ expense, onClick }: { expense: ExpenseSummary; onClick: () => void }) => {
  const Icon = categoryIcons[expense.category] ?? CircleDollarSignIcon
  const { formatDate } = useFormatDate()

  return (
    <button
      type="button"
      className="w-full p-3 flex items-center gap-3 bg-card rounded-lg text-left hover:bg-card/80 transition-colors"
      onClick={onClick}
    >
      <div className="p-2.5 bg-secondary rounded-full shrink-0">
        <Icon className="size-5 text-primary" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <span className="text-sm font-medium truncate">{expense.title}</span>
        <span className="text-xs text-muted-foreground">{formatDate(new Date(expense.createdAt), 'EEEE, HH:mm')}</span>
      </div>

      <div className="flex flex-col items-end shrink-0">
        <span className="text-sm font-semibold">{formatCurrency(expense.totalAmount, expense.currency)}</span>
        <div className="flex items-center gap-0.5 text-muted-foreground">
          <UsersIcon className="size-3" />
          <span className="text-xs">{expense.participantsCount}</span>
        </div>
      </div>
    </button>
  )
}

const ExpenseDetailDialog = ({
  expense,
  participants,
  onClose,
  onEdit,
  onDelete,
}: {
  expense: ExpenseSummary | null
  participants: ParticipantSummary[]
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()

  if (!expense) {
    return null
  }

  const Icon = categoryIcons[expense.category] ?? CircleDollarSignIcon
  const payer = participants.find(p => p.userId === expense.paidByUserId)

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <div className="flex flex-col items-center gap-4">
            <DialogTitle>{expense.title}</DialogTitle>
            <div className="p-2.5 bg-secondary rounded-full shrink-0">
              <Icon className="size-5 text-primary" />
            </div>
            <DialogDescription>
              {t(categoryLabels[expense.category] ?? expense.category)} &middot;{' '}
              {formatDate(new Date(expense.createdAt), 'dd/MM/yyyy, HH:mm')}
            </DialogDescription>
          </div>
        </DialogHeader>

        <Separator />

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t('Amount')}</span>
            <span className="text-sm font-semibold">{formatCurrency(expense.totalAmount, expense.currency)}</span>
          </div>

          {expense.description && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{t('Description')}</span>
              <span className="text-sm">{expense.description}</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t('Paid by')}</span>
            <div className="flex items-center gap-2">
              {payer && (
                <Avatar className="size-5 text-[10px]">
                  <AvatarImage src={resolveMediaUrl(payer.avatar.url)} alt={payer.name} />
                  <AvatarFallback style={{ backgroundColor: payer.avatar.color }}>
                    {payer.avatar.initials}
                  </AvatarFallback>
                </Avatar>
              )}
              <span className="text-sm">{payer?.name ?? '-'}</span>
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">{t('Participants')}</span>
          {expense.assignments.map(assignment => {
            const participant = participants.find(p => p.userId === assignment.userId)
            return (
              <div key={assignment.userId} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {participant && (
                    <Avatar className="size-6 text-[10px]">
                      <AvatarImage src={resolveMediaUrl(participant.avatar.url)} alt={participant.name} />
                      <AvatarFallback style={{ backgroundColor: participant.avatar.color }}>
                        {participant.avatar.initials}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <span className="text-sm">{participant?.name ?? '-'}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatCurrency(assignment.owedAmount, expense.currency)}
                </span>
              </div>
            )
          })}
        </div>

        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="flex-1" onClick={onEdit}>
            <PencilIcon className="size-4" />
            {t('Edit Expense')}
          </Button>
          <Button variant="destructive" className="flex-1" onClick={onDelete}>
            <Trash2Icon className="size-4" />
            {t('Delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const ExpensesPageLoading = ({ navigate }: { navigate: ReturnType<typeof useExpensesPageModel>['navigate'] }) => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center border-b border-border">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Expenses')}</h1>
        </div>
      </header>

      <div className="w-full p-4 flex flex-col gap-4">
        <Skeleton className="h-65 w-full rounded-lg" />

        <Skeleton className="h-16 w-full rounded-lg" />

        <div className="flex gap-2">
          <Skeleton className="h-8 w-32 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>

        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    </div>
  )
}
