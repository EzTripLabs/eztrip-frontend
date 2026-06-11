import { CopyIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useClipboard } from '@/hooks/helpers/use-clipboard'

type DeleteAccountConfirmationDialogProps = {
  isDeleting: boolean
  onConfirm: () => void
  onClose: () => void
}

export const DeleteAccountConfirmationDialog = ({
  isDeleting,
  onConfirm,
  onClose,
}: DeleteAccountConfirmationDialogProps) => {
  const { t } = useTranslation()
  const { copy } = useClipboard()
  const [deleteConfirmation, setDeleteConfirmation] = useState('')

  const confirmationWord = t('Confirmation keyword')

  const canConfirmDelete = deleteConfirmation.trim() === confirmationWord

  return (
    <Dialog
      open
      onOpenChange={open => {
        if (!open) {
          onClose()
        }
      }}
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t('Remove account')}</DialogTitle>
        </DialogHeader>

        <DialogDescription className="text-sm">
          {t('To confirm, type {{keyword}}. This action cannot be undone.', { keyword: t('Confirmation keyword') })}
        </DialogDescription>

        <div className="flex items-center justify-between gap-2 rounded-md border border-border px-3">
          <span className="truncate text-sm font-medium">{confirmationWord}</span>

          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => copy(confirmationWord)}
            data-testid="copy-confirmation-word-button"
          >
            <CopyIcon className="size-4" />
          </Button>
        </div>

        <Input
          value={deleteConfirmation}
          onChange={event => setDeleteConfirmation(event.target.value)}
          placeholder={t('Type {{keyword}} to confirm', { keyword: t('Confirmation keyword') })}
          data-testid="delete-account-confirmation-input"
        />

        <DialogFooter>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={!canConfirmDelete || isDeleting}
            data-testid="delete-account-confirm-button"
          >
            {t('Delete account')}
          </Button>

          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            {t('Cancel')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
