import { XIcon } from 'lucide-react'
import { memo, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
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

    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const isEmptyItem = !title.trim()

    useEffect(() => {
      if (autoFocus) {
        textareaRef.current?.focus()
        onFocused?.()
      }
    }, [autoFocus, onFocused])

    return (
      <div className="w-full grid grid-cols-[1fr_20px_auto] items-center gap-3 p-3 border rounded-xl">
        <textarea
          ref={textareaRef}
          data-testid={`packing-item-input-${itemId}`}
          placeholder={t('Add item...')}
          aria-checked={checked}
          rows={1}
          maxLength={255}
          className="h-full max-h-15 field-sizing-content w-full text-sm aria-checked:line-through aria-checked:text-muted-foreground resize-none outline-0"
          value={title}
          onBlur={() => onBlur(itemId)}
          onChange={event => onTitleChange(itemId, event.target.value)}
          onKeyDown={event => {
            if (title.length === 0 && event.code === 'Backspace') {
              onRemove(itemId)
            }
          }}
        />

        <Checkbox
          data-testid={`packing-item-checkbox-${itemId}`}
          aria-hidden={isEmptyItem}
          disabled={isEmptyItem}
          className="size-5 mt-1 aria-hidden:invisible"
          checked={checked}
          onCheckedChange={() => onToggle(itemId)}
        />

        <button
          type="button"
          aria-hidden={isEmptyItem}
          aria-label={t('Remove item')}
          className="flex items-center justify-center text-muted-foreground aria-hidden:invisible"
          onClick={() => onRemove(itemId)}
          data-testid={`packing-remove-item-${itemId}`}
        >
          <XIcon className="size-5 shrink-0" />
        </button>
      </div>
    )
  },
)
