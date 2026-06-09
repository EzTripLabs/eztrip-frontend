import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AdaptiveDialogClose,
  AdaptiveDialogContent,
  AdaptiveDialogDescription,
  AdaptiveDialogFooter,
  AdaptiveDialogHeader,
  AdaptiveDialogRoot,
  AdaptiveDialogTitle,
  AdaptiveDialogTrigger,
} from '@/components/ui/adaptive-dialog'
import { Button } from '../ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

const languages = [
  { label: 'Português', value: 'ptBR' },
  { label: 'English', value: 'enUS' },
] as const

type LanguageSettingsDrawerProps = {
  children: React.ReactNode
  language: string
  onSelect: (language: string) => void
}

export const LanguageSettingsDrawer = ({ children, language, onSelect }: LanguageSettingsDrawerProps) => {
  const { t } = useTranslation()
  const [selectedLanguage, setSelectedLanguage] = useState(language)

  return (
    <AdaptiveDialogRoot>
      <AdaptiveDialogTrigger data-testid="user-settings-language-button">{children}</AdaptiveDialogTrigger>

      <AdaptiveDialogContent className="flex flex-col" data-testid="language-settings-container">
        <AdaptiveDialogHeader>
          <AdaptiveDialogTitle>{t('Language settings')}</AdaptiveDialogTitle>
          <AdaptiveDialogDescription>{t('Select your preferred language')}</AdaptiveDialogDescription>
        </AdaptiveDialogHeader>

        <div className="px-4 pb-2 sm:p-0">
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger className="w-full" data-testid="select-language-trigger">
              <SelectValue placeholder="Select a language" />
            </SelectTrigger>

            <SelectContent>
              {languages.map(language => (
                <SelectItem key={language.value} value={language.value} data-testid={`option-${language.value}`}>
                  {language.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <AdaptiveDialogFooter className="w-full">
          <AdaptiveDialogClose asChild>
            <Button onClick={() => onSelect(selectedLanguage)} data-testid="language-settings-save-button">
              {t('Save')}
            </Button>
          </AdaptiveDialogClose>

          <AdaptiveDialogClose asChild>
            <Button variant="outline">{t('Back')}</Button>
          </AdaptiveDialogClose>
        </AdaptiveDialogFooter>
      </AdaptiveDialogContent>
    </AdaptiveDialogRoot>
  )
}
