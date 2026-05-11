export type ExpenseAssignment = {
  userId: string
  owedAmount: number
}

export type ExpenseSummary = {
  id: string
  tripId: string
  title: string
  description: string
  category: string
  totalAmount: number
  currency: string
  paidByUserId: string
  createdAt: string
  updatedAt: string
  assignments: ExpenseAssignment[]
  participantsCount: number
  totalOwed: number
  eventId?: string | null
}
