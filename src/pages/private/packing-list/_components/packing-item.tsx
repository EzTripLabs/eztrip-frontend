import { XIcon } from 'lucide-react'
import { memo, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'

type PackingItemProps = {
  itemId: string
  title: string
  checked: boolean
  onToggle: (itemId: string) => void
  onTitleChange: (itemId: string, title: string) => void
  onBlur: (itemId: string) => void
  onRemove: (itemId: string) => void
  autoFocus?: boolean
  onFocused?: () => void
}

export const PackingItem = memo(
  ({ itemId, title, checked, onToggle, onTitleChange, onBlur, onRemove, autoFocus, onFocused }: PackingItemProps) => {
    const { t } = useTranslation()

    const inputRef = useRef<HTMLInputElement>(null)

    const isEmptyItem = !title.trim()

    useEffect(() => {
      if (autoFocus) {
        inputRef.current?.focus()
        onFocused?.()
      }
    }, [autoFocus, onFocused])

    return (
      <div className="w-full grid grid-cols-[48px_1fr_48px] items-center gap-1 border rounded-xl">
        <div className="p-3 size-12 flex items-center justify-center" onClick={() => onToggle(itemId)}>
          <Checkbox
            aria-disabled={isEmptyItem}
            disabled={isEmptyItem}
            className="size-6 aria-disabled:opacity-50"
            checked={checked}
            data-testid={`packing-item-checkbox-${itemId}`}
          />
        </div>

        <input
          ref={inputRef}
          data-testid={`packing-item-input-${itemId}`}
          placeholder={t('Add item...')}
          aria-checked={checked}
          maxLength={255}
          className="w-full aria-checked:line-through aria-checked:text-muted-foreground outline-0"
          value={title}
          onBlur={() => onBlur(itemId)}
          onChange={event => onTitleChange(itemId, event.target.value)}
          onKeyDown={event => {
            if (title.length === 0 && event.code === 'Backspace') {
              onRemove(itemId)
            }
          }}
        />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-hidden={isEmptyItem}
          aria-label={t('Remove item')}
          className="p-3 size-12 flex items-center justify-center text-muted-foreground aria-hidden:invisible"
          onClick={() => onRemove(itemId)}
          data-testid={`packing-remove-item-${itemId}`}
        >
          <XIcon className="size-6 shrink-0" />
        </Button>
      </div>
    )
  },
)
