import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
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
    <Drawer>
      <DrawerTrigger data-testid="user-settings-language-button">{children}</DrawerTrigger>

      <DrawerContent className="flex flex-col items-center" data-testid="language-settings-container">
        <DrawerHeader>
          <DrawerTitle>{t('Language settings')}</DrawerTitle>
          <DrawerDescription>{t('Select your preferred language')}</DrawerDescription>
        </DrawerHeader>

        <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
          <SelectTrigger className="w-[180px]" data-testid="select-language-trigger">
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

        <DrawerFooter className="w-full">
          <DrawerClose asChild>
            <Button
              className="w-full"
              onClick={() => onSelect(selectedLanguage)}
              data-testid="language-settings-save-button"
            >
              {t('Save')}
            </Button>
          </DrawerClose>

          <DrawerClose asChild>
            <Button variant="outline" className="w-full">
              {t('Back')}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
