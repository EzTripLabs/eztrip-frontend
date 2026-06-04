import { QueryClient } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QueryKeys } from '@/types/query-keys'
import type { BudgetSummary } from '@/types/trip-types'
import type { RealTimeHandlerResources } from '..'
import { budgetUpdatedHandler } from './budget-updated-handler'

const createBudgetSummary = (overrides: Partial<BudgetSummary> = {}): BudgetSummary => ({
  amount: 5000,
  currency: 'BRL',
  used: 1000,
  remaining: 4000,
  usedPercent: 20,
  ...overrides,
})

const mockResources = {
  currentUser: { id: 'user-1', name: 'User', language: 'en', avatar: { url: '', initials: 'U', color: '#000' } },
  t: (value: string) => value,
  toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
  navigate: vi.fn(),
  location: { pathname: '/trips/trip-1/expenses' },
  sendToServer: vi.fn(),
} as unknown as RealTimeHandlerResources

describe('budgetUpdatedHandler', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('updates the budget cache with the new budget', () => {
    const queryClient = new QueryClient()
    const oldBudget = createBudgetSummary({ amount: 3000, usedPercent: 10 })
    const newBudget = createBudgetSummary({ amount: 5000, usedPercent: 20 })

    queryClient.setQueryData([QueryKeys.GetMyBudget, 'trip-1'], oldBudget)

    budgetUpdatedHandler({ tripId: 'trip-1', budget: newBudget }, { ...mockResources, queryClient })

    expect(queryClient.getQueryData([QueryKeys.GetMyBudget, 'trip-1'])).toEqual(newBudget)
  })

  it('creates cache entry when no prior data exists', () => {
    const queryClient = new QueryClient()
    const budget = createBudgetSummary()

    budgetUpdatedHandler({ tripId: 'trip-1', budget }, { ...mockResources, queryClient })

    expect(queryClient.getQueryData([QueryKeys.GetMyBudget, 'trip-1'])).toEqual(budget)
  })

  it('does not crash when budget is null', () => {
    const queryClient = new QueryClient()

    expect(() =>
      budgetUpdatedHandler(
        { tripId: 'trip-1', budget: null as unknown as BudgetSummary },
        { ...mockResources, queryClient },
      ),
    ).not.toThrow()
  })

  it('falls back to invalidateQueries when setQueryData throws', () => {
    const queryClient = new QueryClient()
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const setSpy = vi.spyOn(queryClient, 'setQueryData').mockImplementationOnce(() => {
      throw new Error('fail')
    })

    budgetUpdatedHandler({ tripId: 'trip-1', budget: createBudgetSummary() }, { ...mockResources, queryClient })

    expect(setSpy).toHaveBeenCalled()
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: [QueryKeys.GetMyBudget, 'trip-1'] })
  })
})
