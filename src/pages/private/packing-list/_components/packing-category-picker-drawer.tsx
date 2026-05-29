import { BoxIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AdaptiveDialogContent,
  AdaptiveDialogDescription,
  AdaptiveDialogHeader,
  AdaptiveDialogRoot,
  AdaptiveDialogTitle,
} from '@/components/ui/adaptive-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Separator } from '@/components/ui/separator'
import { categoryTemplates } from '../page-model'

type PackingCategoryPickerDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  addedCategoryIds: Set<string>
  onAddPredefined: (templateId: string) => void
  onAddCustom: (name: string) => boolean
}

export function PackingCategoryPickerDrawer({
  open,
  onOpenChange,
  addedCategoryIds,
  onAddPredefined,
  onAddCustom,
}: PackingCategoryPickerDrawerProps) {
  const { t } = useTranslation()

  const [customCategoryName, setCustomCategoryName] = useState('')

  const availableTemplates = categoryTemplates.filter(template => !addedCategoryIds.has(template.templateKey))

  const handleCreateCustomCategory = () => {
    const hasBeenCreated = onAddCustom(customCategoryName)
    if (hasBeenCreated) {
      setCustomCategoryName('')
    }
  }

  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <AdaptiveDialogRoot open={open} onOpenChange={onOpenChange}>
      <AdaptiveDialogContent className="p-4" data-testid="packing-category-drawer">
        <AdaptiveDialogHeader>
          <AdaptiveDialogTitle>{t('Add category')}</AdaptiveDialogTitle>

          <AdaptiveDialogDescription>{t('Select or create a category')}</AdaptiveDialogDescription>
        </AdaptiveDialogHeader>

        <div className="flex flex-col gap-4 overflow-y-auto">
          {availableTemplates.length === 0 && (
            <p className="text-center text-xs text-muted-foreground">{t('All preset categories added')}</p>
          )}

          {availableTemplates.length > 0 && (
            <div className="w-full grid grid-cols-1 gap-2">
              {availableTemplates.map(template => (
                <Item
                  key={template.templateKey}
                  variant="outline"
                  className="w-full grid grid-cols-[20px_1fr] gap-2 overflow-hidden"
                  onClick={() => onAddPredefined(template.templateKey)}
                  data-testid={`packing-template-option-${template.templateKey}`}
                >
                  <ItemMedia>
                    <template.icon className="size-5 shrink-0" />
                  </ItemMedia>

                  <ItemContent>
                    <ItemTitle>{t(template.name)}</ItemTitle>
                  </ItemContent>
                </Item>
              ))}
            </div>
          )}

          <Separator className="my-3" />

          <div className="flex flex-col items-center gap-4 pb-0">
            <div className="flex items-center gap-2 text-sm font-medium">
              <BoxIcon className="size-5 shrink-0" />

              <span>{t('Custom category')}</span>
            </div>

            <Input
              ref={inputRef}
              maxLength={100}
              value={customCategoryName}
              placeholder={t('Category name')}
              onChange={e => setCustomCategoryName(e.currentTarget.value)}
              onFocus={() => {
                if (!inputRef.current) {
                  return
                }

                setTimeout(() => {
                  inputRef.current?.scrollIntoView({
                    behavior: 'auto',
                    block: 'end',
                  })
                }, 100)
              }}
              data-testid="packing-custom-category-input"
            />

            <Button
              type="button"
              className="w-full"
              onClick={handleCreateCustomCategory}
              data-testid="packing-create-custom-category-button"
            >
              {t('Create custom category')}
            </Button>
          </div>
        </div>
      </AdaptiveDialogContent>
    </AdaptiveDialogRoot>
  )
}
