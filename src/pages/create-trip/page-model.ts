import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { CreateTripService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'

type PermissionKey = keyof typeof DEFAULT_PERMISSIONS

export const DEFAULT_PERMISSIONS = {
  'Invites.InviteOtherParticipants': false,
  'Invites.AcceptInvitations': false,
  'Events.Add': true,
  'Expenses.Add': true,
  'Tasks.Add': true,
  'Memories.Add': true,
  'Polls.Add': true,
} as const

export const groupedPermissions: { groupLabel: string; permissions: { label: string; permission: PermissionKey }[] }[] =
  [
    {
      groupLabel: 'Invites',
      permissions: [
        { label: 'Invite other participants', permission: 'Invites.InviteOtherParticipants' },
        { label: 'Accept invitations', permission: 'Invites.AcceptInvitations' },
      ],
    },
    {
      groupLabel: 'Events',
      permissions: [{ label: 'Add events', permission: 'Events.Add' }],
    },
    {
      groupLabel: 'Expenses',
      permissions: [{ label: 'Add expenses', permission: 'Expenses.Add' }],
    },
    {
      groupLabel: 'Tasks',
      permissions: [{ label: 'Add tasks', permission: 'Tasks.Add' }],
    },
    {
      groupLabel: 'Memories',
      permissions: [{ label: 'Add memories', permission: 'Memories.Add' }],
    },
    {
      groupLabel: 'Polls',
      permissions: [{ label: 'Add polls', permission: 'Polls.Add' }],
    },
  ]

const createTripFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }).max(255),
  destination: z.string().min(2, { message: 'Destination must be at least 2 characters' }).max(255),
  period: z
    .object({
      startDate: z.date({ error: 'Start date is required' }),
      endDate: z.date({ error: 'End date is required' }),
    })
    .refine(val => val.startDate && val.endDate && val.startDate <= val.endDate, {
      error: 'End date must be after start date',
    }),
  permissions: z.record(z.string(), z.boolean()),
})

const MAX_STEP = 2

export const useCreateTripModel = ({ createTripService }: { createTripService: CreateTripService }) => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)

  const {
    register,
    control,
    handleSubmit: handleFormSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createTripFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      destination: '',
      period: { startDate: undefined, endDate: undefined },
      permissions: DEFAULT_PERMISSIONS,
    },
  })

  const queryClient = useQueryClient()

  const { mutateAsync } = useMutation({
    mutationFn: createTripService,
    onSuccess: ({ tripId }) => {
      navigate({ to: '/trips/$tripId', params: { tripId } })

      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTrips] })
    },
  })

  const nextStep = async () => {
    if (step === 1) {
      // valida os campos do step 1
      const valid = await trigger(['name', 'destination', 'period'])
      if (!valid) {
        return
      }
    }

    if (step < MAX_STEP) {
      setStep(s => s + 1)
    }
  }

  const backStep = () => {
    if (step > 1) {
      setStep(s => s - 1)
      return
    }

    navigate({ to: '..' })
  }

  const handleSubmit = handleFormSubmit(async values => {
    if (step < MAX_STEP) {
      nextStep()
      return
    }

    await mutateAsync({
      name: values.name,
      destination: values.destination,
      startAt: values.period.startDate,
      endAt: values.period.endDate,
      permissions: Object.entries(values.permissions).map(([key, value]) => ({ module: key, value: String(value) })),
    })
  })

  return {
    register,
    control,
    handleSubmit,
    trigger,
    errors,
    isSubmitting,
    step,
    maxStep: MAX_STEP,
    nextStep,
    backStep,
    groupedPermissions,
  }
}
