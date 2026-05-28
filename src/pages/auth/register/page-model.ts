import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod/v4'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { type RedirectToGoogleSignInService, type RegisterService } from '@/services/auth'
import { passwordPattern } from '@/utils/password-regex'

const registerFormSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: 'Name must be at least 2 characters' })
      .max(255, { message: 'Name cannot have more than 255 characters' }),
    email: z.string().email({ message: 'Invalid email' }),
    password: z.string().min(8, { message: 'Password must be at least 8 characters' }).regex(passwordPattern, {
      message: 'Password must contain an uppercase letter, a lowercase letter, a number and a symbol',
    }),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Confirm password must match the password',
    path: ['confirmPassword'],
  })

type UseRegisterPageModel = {
  registerService: RegisterService
  redirectToGoogleSignInService: RedirectToGoogleSignInService
}

export const useRegisterPageModel = ({ registerService, redirectToGoogleSignInService }: UseRegisterPageModel) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { redirectTo } = useSearch({ strict: false })
  const { errorHandler } = useErrorHandler()

  const [acceptedTerms, setAcceptedTerms] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerFormSchema),
  })

  const { mutate, isPending } = useMutation({
    mutationFn: registerService,
    onSuccess(_data, variables) {
      toast.success(t('Account created successfully'))

      navigate({ to: '/verify-email', search: { email: variables.email, redirectTo } })
    },
    onError: errorHandler,
  })

  return {
    register,
    handleSubmit: handleSubmit(data =>
      mutate({
        name: data.name,
        email: data.email,
        password: data.password,
        afterVerifyEmailRedirectToPath: redirectTo,
      }),
    ),
    errors,
    isPending,
    acceptedTerms,
    setAcceptedTerms,
    continueWithGoogle: () => redirectToGoogleSignInService(redirectTo),
  }
}
