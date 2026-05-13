import { Link } from '@tanstack/react-router'
import { LanguagesIcon, LogOutIcon, User2Icon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTrigger } from '@/components/ui/sheet'
import type { UserSummary } from '@/types/user-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { LanguageSettingsDrawer } from '../language-settings-drawer'

type UserSettingsSheetProps = {
  userSummary: UserSummary
  changeLanguage: (language: string) => void
  logout: () => void
}

export function UserSettingsSheet({ userSummary, changeLanguage, logout }: UserSettingsSheetProps) {
  const { t } = useTranslation()

  return (
    <Sheet>
      <SheetTrigger>
        <Avatar className="size-12" data-testid="user-avatar">
          <AvatarImage src={resolveMediaUrl(userSummary?.avatar.url)} alt={userSummary?.name} />

          <AvatarFallback style={{ backgroundColor: userSummary.avatar.color }}>
            {userSummary?.avatar.initials}
          </AvatarFallback>
        </Avatar>
      </SheetTrigger>

      <SheetContent className="gap-4 py-6 px-4" data-testid="user-settings-container">
        <SheetHeader className="p-0 flex flex-row items-center gap-2">
          <Avatar className="size-12" data-testid="user-settings-avatar">
            <AvatarImage src={resolveMediaUrl(userSummary?.avatar.url)} alt={userSummary?.name} />

            <AvatarFallback style={{ backgroundColor: userSummary.avatar.color }}>
              {userSummary?.avatar.initials}
            </AvatarFallback>
          </Avatar>

          <span className="truncate" data-testid="user-settings-name">
            {userSummary.name}
          </span>
        </SheetHeader>

        <Separator />

        <section className="flex-1 flex flex-col gap-2">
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

        <SheetFooter className="p-0">
          <Item variant="button" size="sm" onClick={logout} data-testid="user-settings-logout-button">
            <ItemMedia>
              <LogOutIcon className="size-5" />
            </ItemMedia>

            <ItemContent>
              <ItemTitle>{t('Sign out')}</ItemTitle>
            </ItemContent>
          </Item>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
