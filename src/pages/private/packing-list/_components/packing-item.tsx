import { XIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from '@/components/ui/checkbox'

type PackingItemProps = {
  title: string
  checked: boolean
  onToggle: () => void
  onTitleChange: (title: string) => void
  onBlur: () => void
  onRemove: () => void
  autoFocus?: boolean
  onFocused?: () => void
}

export function PackingItem({
  title,
  checked,
  onToggle,
  onTitleChange,
  onBlur,
  onRemove,
  autoFocus,
  onFocused,
}: PackingItemProps) {
  const { t } = useTranslation()

  const isEmptyItem = !title.trim()

  const textareaRef = useRef<HTMLTextAreaElement>(null)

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
        placeholder={t('Add item...')}
        aria-checked={checked}
        rows={1}
        className="h-full max-h-15 field-sizing-content w-full text-sm aria-checked:line-through aria-checked:text-muted-foreground resize-none outline-0"
        value={title}
        onBlur={onBlur}
        onChange={event => onTitleChange(event.target.value)}
      />

      <Checkbox
        aria-hidden={isEmptyItem}
        className="size-5 mt-1 aria-hidden:invisible"
        checked={checked}
        onCheckedChange={onToggle}
      />

      <button
        type="button"
        aria-hidden={isEmptyItem}
        aria-label={t('Remove item')}
        className="flex items-center justify-center text-muted-foreground aria-hidden:invisible"
        onClick={onRemove}
      >
        <XIcon className="size-5 shrink-0" />
      </button>
    </div>
  )
}
