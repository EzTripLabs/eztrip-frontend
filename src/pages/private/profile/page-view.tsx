import { Link } from '@tanstack/react-router'
import { ChevronRightIcon, Trash2Icon, User2Icon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { PageHeader } from '@/components/page-header'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { DeleteAccountConfirmationDialog } from './_components/delete-account-confirmation-dialog'
import type { useProfilePageModel } from './page-model'

export const ProfilePageView = ({
  userSummary,
  isDeleteDialogOpen,
  isDeleting,
  handleDeleteAccount,
  handleConfirmDelete,
  handleCloseDialog,
}: ReturnType<typeof useProfilePageModel>) => {
  const { t } = useTranslation()
  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Profile')} historyGoBackBehavior />

      <main className="w-full max-w-4xl flex-1 overflow-y-auto p-4 flex flex-col gap-6">
        {userSummary && (
          <div className="flex flex-col items-center gap-3">
            <AppAvatar avatar={userSummary.avatar} size="3xl" data-testid="profile-avatar" alt={userSummary.name} />

            <span className="text-center text-xl font-semibold">{userSummary.name}</span>
          </div>
        )}

        <section className="flex flex-col gap-2">
          <Link to="/profile/edit" data-testid="profile-edit-link">
            <Item variant="button" data-testid="profile-settings-info-link">
              <ItemMedia>
                <User2Icon className="size-5" />
              </ItemMedia>

              <ItemContent>
                <ItemTitle>{t('Profile information')}</ItemTitle>
                <ItemDescription>{t('Edit your name, photo and avatar')}</ItemDescription>
              </ItemContent>

              <ChevronRightIcon className="size-5 text-muted-foreground" />
            </Item>
          </Link>

          <Item variant="button" data-testid="profile-settings-remove-link" onClick={handleDeleteAccount}>
            <ItemMedia>
              <Trash2Icon className="size-5 text-destructive" />
            </ItemMedia>

            <ItemContent>
              <ItemTitle className="text-destructive">{t('Remove account')}</ItemTitle>
              <ItemDescription>{t('Permanently delete your account and all your data')}</ItemDescription>
            </ItemContent>

            <ChevronRightIcon className="size-5 text-muted-foreground" />
          </Item>
        </section>
      </main>

      {isDeleteDialogOpen && (
        <DeleteAccountConfirmationDialog
          isDeleting={isDeleting}
          onConfirm={handleConfirmDelete}
          onClose={handleCloseDialog}
        />
      )}
    </div>
  )
}
