import { Link } from '@tanstack/react-router'
import { CameraIcon, ImageIcon, PaletteIcon, PencilIcon, SmileIcon, Trash2 } from 'lucide-react'
import { useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import { AvatarCropDialog } from './_components/avatar-crop-dialog'
import { ProfileEditPageLoading } from './_components/profile-edit-page-loading'
import type { AvatarMode, useProfileEditPageModel } from './page-model'

const AvatarModeTabs = ({ value, onChange }: { value: AvatarMode; onChange: (mode: AvatarMode) => void }) => {
  const { t } = useTranslation()

  return (
    <div className="flex rounded-lg bg-muted p-1" data-testid="avatar-mode-switcher">
      <button
        type="button"
        className={cn(
          'flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all',
          value === 'initials' && 'bg-background text-foreground shadow-xs',
          value !== 'initials' && 'text-muted-foreground hover:text-foreground',
        )}
        aria-selected={value === 'initials'}
        data-testid="avatar-mode-initials"
        onClick={() => onChange('initials')}
      >
        <SmileIcon className="size-4" />
        {t('Initials')}
      </button>

      <button
        type="button"
        className={cn(
          'flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all',
          value === 'photo' && 'bg-background text-foreground shadow-xs',
          value !== 'photo' && 'text-muted-foreground hover:text-foreground',
        )}
        aria-selected={value === 'photo'}
        data-testid="avatar-mode-photo"
        onClick={() => onChange('photo')}
      >
        <ImageIcon className="size-4" />
        {t('Photo')}
      </button>
    </div>
  )
}

export const ProfileEditPageView = ({
  userSummary,
  form,
  handleSubmit,
  avatarMode,
  avatarInitials,
  selectedColor,
  previewUrl,
  isUploading,
  isSaving,
  canSave,
  cropDialogOpen,
  cropFileUrl,
  avatarColors,
  handleAvatarModeChange,
  handleColorSelect,
  handleFileSelect,
  handleCropComplete,
  handleCropCancel,
  handleDeletePhoto,
}: ReturnType<typeof useProfileEditPageModel>) => {
  const { t } = useTranslation()

  const nameId = useId()

  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!userSummary) {
    return <ProfileEditPageLoading />
  }

  return (
    <div className="h-dvh flex md:items-center justify-center">
      <div className="md:max-h-9/10 w-full md:max-w-180 flex flex-col items-center md:bg-card md:border border-border md:rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <PageHeader title={t('Edit profile')} goBackTo="/profile" />

        <div className="w-full h-full py-4 px-4 overflow-y-auto">
          <form className="h-full flex flex-col gap-6 justify-between" onSubmit={handleSubmit}>
            <FieldGroup className="flex flex-col items-center gap-6" data-testid="profile-edit-form">
              <AvatarModeTabs value={avatarMode} onChange={handleAvatarModeChange} />

              {avatarMode === 'photo' && (
                <div className="relative inline-flex" data-testid="profile-avatar-container">
                  <AppAvatar
                    avatar={{
                      url: userSummary.avatar?.url,
                      updatedAt: userSummary.avatar?.updatedAt,
                      color: '',
                      initials: '',
                    }}
                    size="4xl"
                    data-testid="profile-edit-avatar"
                    src={previewUrl ?? undefined}
                    alt={userSummary.name}
                    fallback={
                      isUploading ? (
                        <Spinner className="size-10 text-foreground" />
                      ) : (
                        <CameraIcon className="size-10 text-muted-foreground" />
                      )
                    }
                  />

                  {isUploading && (
                    <div
                      className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40"
                      data-testid="profile-edit-avatar-uploading"
                    >
                      <Spinner className="size-10 text-foreground" />
                    </div>
                  )}

                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className="absolute bottom-1 right-1 flex size-10 items-center justify-center rounded-full bg-foreground text-background shadow-md hover:opacity-90 transition-opacity disabled:opacity-50"
                        data-testid="profile-edit-avatar-button"
                        disabled={isUploading}
                      >
                        <PencilIcon className="size-5" />
                      </button>
                    </PopoverTrigger>

                    <PopoverContent align="end" className="w-auto min-w-36 p-0">
                      <Item variant="default" size="sm" role="button" onClick={() => fileInputRef.current?.click()}>
                        <ItemMedia>
                          <ImageIcon className="size-5" />
                        </ItemMedia>

                        <ItemContent>
                          <ItemTitle>{t('Choose photo')}</ItemTitle>
                        </ItemContent>
                      </Item>

                      <Item
                        variant="default"
                        size="sm"
                        role="button"
                        className="text-destructive focus:text-destructive"
                        onClick={handleDeletePhoto}
                      >
                        <ItemMedia>
                          <Trash2 className="size-5" />
                        </ItemMedia>

                        <ItemContent>
                          <ItemTitle className="text-destructive">{t('Delete photo')}</ItemTitle>
                        </ItemContent>
                      </Item>
                    </PopoverContent>
                  </Popover>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    data-testid="profile-edit-avatar-input"
                    onChange={e => {
                      const file = e.target.files?.[0]
                      if (file) {
                        handleFileSelect(file)
                      }
                      e.target.value = ''
                    }}
                  />
                </div>
              )}

              {avatarMode === 'initials' && (
                <div className="flex flex-col items-center gap-2" data-testid="profile-avatar-container">
                  <AppAvatar
                    avatar={{ url: '', initials: avatarInitials, color: selectedColor }}
                    size="4xl"
                    data-testid="profile-edit-avatar"
                  />

                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        data-testid="color-picker-trigger"
                      >
                        <span className="inline-block size-4 rounded-full" style={{ backgroundColor: selectedColor }} />
                        {t('Change color')}
                        <PaletteIcon className="size-4" />
                      </button>
                    </PopoverTrigger>

                    <PopoverContent align="center" className="w-auto p-3" data-testid="color-picker-popover">
                      <div className="grid grid-cols-4 gap-2" data-testid="profile-edit-colors">
                        {avatarColors.map(color => (
                          <button
                            key={color}
                            type="button"
                            className={cn(
                              'size-8 rounded-full transition-all hover:scale-110',
                              selectedColor === color && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                            )}
                            style={{ backgroundColor: color }}
                            data-testid={`color-${color.replace('#', '')}`}
                            onClick={() => handleColorSelect(color)}
                          />
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              <Field className="w-full">
                <FieldLabel htmlFor={nameId}>{t('Name')}</FieldLabel>

                <Input
                  id={nameId}
                  type="text"
                  placeholder={t('Your name')}
                  maxLength={255}
                  data-testid="name-input"
                  {...form.register('name')}
                />

                <FieldError data-testid="name-error">{t(form.formState.errors.name?.message ?? '')}</FieldError>
              </Field>
            </FieldGroup>

            <div className="flex flex-col gap-4">
              <Button type="submit" className="w-full" data-testid="save-profile-button" disabled={!canSave}>
                {isSaving ? t('Saving...') : t('Save')}
              </Button>

              <Button type="button" variant="secondary" className="w-full" asChild>
                <Link to="/profile">{t('Back')}</Link>
              </Button>
            </div>
          </form>
        </div>
      </div>

      {cropDialogOpen && cropFileUrl && (
        <AvatarCropDialog imageUrl={cropFileUrl} onCropComplete={handleCropComplete} onClose={handleCropCancel} />
      )}
    </div>
  )
}
