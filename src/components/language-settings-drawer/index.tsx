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

type LanguageSettingsDrawerProps = {
  children: React.ReactNode
  language: string
}

export const LanguageSettingsDrawer = ({ children, language }: LanguageSettingsDrawerProps) => {
  const { t, i18n } = useTranslation()
  const [selectedLanguage, setSelectedLanguage] = useState(language)

  return (
    <Drawer>
      <DrawerTrigger>{children}</DrawerTrigger>

      <DrawerContent className="flex flex-col items-center">
        <DrawerHeader>
          <DrawerTitle>{t('Language settings')}</DrawerTitle>
          <DrawerDescription>{t('Select your preferred language')}</DrawerDescription>
        </DrawerHeader>

        <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select a language" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ptBR">{t('Portuguese')}</SelectItem>
            <SelectItem value="enUS">{t('English')}</SelectItem>
          </SelectContent>
        </Select>

        <DrawerFooter className="w-full">
          <DrawerClose>
            <Button className="w-full" onClick={() => i18n.changeLanguage(selectedLanguage)}>
              {t('Save')}
            </Button>
          </DrawerClose>

          <DrawerClose>
            <Button variant="outline" className="w-full">
              {t('Back')}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
