import { MailIcon, PlusIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { z } from 'zod/v4'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export const emailSchema = z.email().trim().toLowerCase()

type EmailListManagerProps = {
  invitedEmails?: string[]
  selectedEmails: string[]
  onChange: (emails: string[]) => void
}

export const EmailListManager = ({ invitedEmails = [], selectedEmails, onChange }: EmailListManagerProps) => {
  const { t } = useTranslation()

  const [emailInput, setEmailInput] = useState('')

  const addEmail = () => {
    const { data: parsedEmail, success } = emailSchema.safeParse(emailInput)

    if (!success) {
      return
    }

    if (selectedEmails.includes(parsedEmail)) {
      return
    }

    onChange([...selectedEmails, parsedEmail])
    setEmailInput('')
  }

  const removeEmail = (index: number) => {
    onChange(selectedEmails.filter((_, i) => i !== index))
  }

  const isValidEmail = emailSchema.safeParse(emailInput).success

  const alreadyInvited = invitedEmails.includes(emailInput)

  const alreadyAdded = selectedEmails.includes(emailInput)

  const isValidToAdd = isValidEmail && alreadyAdded === false && alreadyInvited === false

  const errorMessage =
    emailInput && !isValidEmail
      ? t('Invalid email')
      : alreadyInvited
        ? t('This email already has a pending invitation')
        : alreadyAdded
          ? t('Email already added')
          : ''

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Input
            type="email"
            placeholder={t('email@example.com')}
            value={emailInput}
            onChange={e => setEmailInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addEmail()
              }
            }}
            aria-invalid={!!emailInput && !isValidToAdd}
            autoComplete="email"
            autoCapitalize="off"
            autoFocus
          />

          <Button
            type="button"
            variant="secondary"
            size="icon-lg"
            className="md:w-auto md:h-auto md:px-4 md:py-2"
            onClick={addEmail}
            disabled={!isValidToAdd}
          >
            <PlusIcon />
            <span className="hidden md:inline">{t('Add')}</span>
          </Button>
        </div>

        {errorMessage && <FieldError>{errorMessage}</FieldError>}
      </div>

      {selectedEmails.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedEmails.map((email, index) => (
            <Badge key={email} variant="outline" className="flex items-center gap-0 p-0 text-sm">
              <div className="flex items-center justify-center py-1.5 pl-3 pr-2">
                <MailIcon className="size-5! shrink-0" />
              </div>

              <span className="mb-0.5 truncate max-w-40">{email}</span>

              <button type="button" onClick={() => removeEmail(index)} className="py-1.5 px-2">
                <XIcon className="size-5 shrink-0" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
