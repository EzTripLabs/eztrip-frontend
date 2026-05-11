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

type DeleteTripConfirmationDialogProps = {
  tripName: string
  isDeleting: boolean
  onConfirm: () => void
  onClose: () => void
}

export const DeleteTripConfirmationDialog = ({
  tripName,
  isDeleting,
  onConfirm,
  onClose,
}: DeleteTripConfirmationDialogProps) => {
  const { t } = useTranslation()

  const { copy } = useClipboard()

  const [deleteConfirmationName, setDeleteConfirmationName] = useState('')

  const canConfirmDelete = deleteConfirmationName.trim() === (tripName.trim() ?? '')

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
          <DialogTitle>{t('Remove trip')}</DialogTitle>
        </DialogHeader>

        <DialogDescription className="text-sm">
          {t('To confirm, type the exact trip name. This action cannot be undone.')}
        </DialogDescription>

        <div className="flex items-center justify-between gap-2 rounded-md border border-border px-3">
          <span className="truncate text-sm font-medium" data-testid="trip-delete-name">
            {tripName ?? '-'}
          </span>

          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => {
              if (!tripName) {
                return
              }

              copy(tripName)
            }}
            data-testid="copy-trip-name-button"
          >
            <CopyIcon className="size-4" />
          </Button>
        </div>

        <Input
          value={deleteConfirmationName}
          onChange={event => setDeleteConfirmationName(event.target.value)}
          placeholder={t('Type trip name to confirm')}
          data-testid="trip-delete-confirmation-input"
        />

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            {t('Cancel')}
          </Button>

          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={!canConfirmDelete || isDeleting}
            data-testid="trip-delete-confirm-button"
          >
            {t('Delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
