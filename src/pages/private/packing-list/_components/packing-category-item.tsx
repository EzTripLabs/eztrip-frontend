import { XIcon } from 'lucide-react'
import type React from 'react'
import { useTranslation } from 'react-i18next'
import type { PackingCategory } from '@/types/packing.types'
import { PackingItem } from './packing-item'

type PackingCategoryItemProps = {
  category: PackingCategory
  CategoryIcon: React.ElementType
  onToggle: (itemId: string) => void
  onItemTitleChange: (itemId: string, title: string) => void
  onItemBlur: (itemId: string) => void
  onRemoveItem: (itemId: string) => void
  onRemoveCategory: () => void
  shouldAutoFocusFirstEmpty: boolean
  onFirstEmptyFocused: () => void
}

export function PackingCategoryItem({
  category,
  CategoryIcon,
  onToggle,
  onItemTitleChange,
  onItemBlur,
  onRemoveItem,
  onRemoveCategory,
  shouldAutoFocusFirstEmpty,
  onFirstEmptyFocused,
}: PackingCategoryItemProps) {
  const { t } = useTranslation()

  const meaningfulItems = category.items.filter(item => item.title.trim())

  const checked = meaningfulItems.filter(item => item.checked).length

  const firstEmptyItemIndex = category.items.findIndex(item => !item.title.trim())

  return (
    <section className="relative w-full flex flex-col bg-card rounded-2xl shadow-sm">
      <div className="sticky -top-1 w-full p-4 pb-3 flex items-center gap-2 bg-card rounded-2xl">
        <CategoryIcon className="size-5" />

        <h2 className="text-base font-medium truncate">{category.name}</h2>

        <span className="mt-0.5 text-xs text-primary rounded-full shrink-0">
          {checked}/{meaningfulItems.length}
        </span>

        <button
          type="button"
          aria-label={t('Remove category {{categoryName}}', { categoryName: category.name })}
          className="ml-auto flex items-center justify-center text-card-foreground"
          onClick={onRemoveCategory}
        >
          <XIcon className="size-5 shrink-0" />
        </button>
      </div>

      <div className="w-full flex flex-col gap-2 bg-card rounded-xl p-4 pt-0">
        {category.items.map((item, index) => (
          <PackingItem
            key={item.id}
            title={item.title}
            checked={item.checked}
            onToggle={() => onToggle(item.id)}
            onTitleChange={title => onItemTitleChange(item.id, title)}
            onBlur={() => onItemBlur(item.id)}
            onRemove={() => onRemoveItem(item.id)}
            autoFocus={shouldAutoFocusFirstEmpty && firstEmptyItemIndex === index}
            onFocused={onFirstEmptyFocused}
          />
        ))}
      </div>
    </section>
  )
}
