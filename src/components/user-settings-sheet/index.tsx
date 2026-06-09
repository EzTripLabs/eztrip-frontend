import { Link } from '@tanstack/react-router'
import { LanguagesIcon, LogOutIcon, User2Icon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Separator } from '@/components/ui/separator'
import type { UserSummary } from '@/types/user-types'
import { LanguageSettingsDrawer } from '../language-settings-drawer'

type UserSettingsSheetProps = {
  userSummary: UserSummary
  changeLanguage: (language: string) => void
  logout: () => void
}

export function UserSettingsSheet({ userSummary, changeLanguage, logout }: UserSettingsSheetProps) {
  const { t } = useTranslation()

  return (
    <Drawer direction="right">
      <DrawerTrigger>
        <AppAvatar avatar={userSummary.avatar} size="2xl" data-testid="user-avatar" />
      </DrawerTrigger>

      <DrawerContent className="gap-4 py-6 px-4" data-testid="user-settings-container">
        <DrawerHeader className="p-0 flex flex-row items-center gap-2">
          <AppAvatar avatar={userSummary.avatar} size="2xl" data-testid="user-settings-avatar" />

          <DrawerTitle className="truncate" data-testid="user-settings-name">
            {userSummary.name}
          </DrawerTitle>
        </DrawerHeader>

        <Separator />

        <section className="flex-1 flex flex-col gap-2 overflow-y-auto">
          <Link to="/profile">
            <Item variant="button" size="sm">
              <ItemMedia>
                <User2Icon className="size-5" />
              </ItemMedia>

              <ItemContent>
                <ItemTitle>{t('Profile')}</ItemTitle>
              </ItemContent>
            </Item>
          </Link>

          <LanguageSettingsDrawer language={userSummary.language} onSelect={changeLanguage}>
            <Item variant="button" size="sm">
              <ItemMedia>
                <LanguagesIcon className="size-5" />
              </ItemMedia>

              <ItemContent>
                <ItemTitle>{t('Language')}</ItemTitle>
              </ItemContent>
            </Item>
          </LanguageSettingsDrawer>
        </section>

        <Separator />

        <DrawerFooter className="p-0">
          <Item variant="button" size="sm" onClick={logout} data-testid="user-settings-logout-button">
            <ItemMedia>
              <LogOutIcon className="size-5" />
            </ItemMedia>

            <ItemContent>
              <ItemTitle>{t('Sign out')}</ItemTitle>
            </ItemContent>
          </Item>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
