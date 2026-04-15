import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { TripSettingsPermissionsPageLoading } from './_components/trip-settings-permissions-page-loading'
import type { useTripSettingsPermissionsPageModel } from './page-model'

export const TripSettingsPermissionsPageView = ({
  form,
  handleSubmit,
  groupedPermissions,
  participants,
  applyToAllParticipants,
  selectedParticipantIds,
  toggleParticipant,
  isLoading,
  isSaving,
}: ReturnType<typeof useTripSettingsPermissionsPageModel>) => {
  const { t } = useTranslation()
  const applyAllId = useId()

  if (isLoading) {
    return <TripSettingsPermissionsPageLoading />
  }

  return (
    <div className="h-dvh flex md:items-center justify-center">
      <div className="h-full md:max-h-9/10 w-full md:max-w-180 md:p-4 flex flex-col items-center md:bg-card md:border border-border md:rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <PageHeader title={t('Trip permissions')} goBackTo="/trips/$tripId/settings" />

        <div className="w-full h-full py-4 md:p-2 px-4 flex flex-col gap-6 overflow-y-auto">
          <form className="flex-1 flex flex-col gap-10" onSubmit={handleSubmit}>
            <FieldGroup className="flex-1" data-testid="trip-permissions-form">
              <div className="flex flex-col items-center gap-2 text-center">
                <FieldLegend className="m-0">
                  {t('Define what each participant can do on the trip, with adjustable permissions')}
                </FieldLegend>
              </div>

              {groupedPermissions.map(({ groupLabel, permissions }) => (
                <FieldSet key={groupLabel}>
                  <FieldLegend>{t(groupLabel)}</FieldLegend>

                  <div className="pl-2 flex flex-col gap-2">
                    {permissions.map(({ label, permission }) => (
                      <Field key={permission} orientation="horizontal">
                        <FieldLabel htmlFor={permission} className="text-muted-foreground">
                          {t(label)}
                        </FieldLabel>

                        <Controller
                          control={form.control}
                          name="permissions"
                          render={({ field: { value, onChange } }) => (
                            <Switch
                              id={permission}
                              checked={Boolean(value[permission])}
                              onCheckedChange={checked => {
                                onChange({
                                  ...value,
                                  [permission]: checked,
                                })
                              }}
                              data-testid={`${permission}-permission-switch`}
                            />
                          )}
                        />
                      </Field>
                    ))}
                  </div>
                </FieldSet>
              ))}

              <FieldSet>
                <FieldLegend>{t('Apply default permissions')}</FieldLegend>

                <Field className="pl-2 flex flex-row gap-2">
                  <Controller
                    control={form.control}
                    name="applyToAllParticipants"
                    render={({ field: { value, onChange } }) => (
                      <Checkbox
                        id={applyAllId}
                        className="max-w-5"
                        checked={value}
                        onCheckedChange={checked => onChange(checked === true)}
                        data-testid="apply-to-all-checkbox"
                      />
                    )}
                  />

                  <div className="w-full flex flex-col">
                    <FieldLabel htmlFor={applyAllId} className="w-full text-muted-foreground">
                      {t('Overwrite all current participants')}
                    </FieldLabel>
                  </div>
                </Field>

                {!applyToAllParticipants && (
                  <div className="flex flex-col gap-2" data-testid="participant-selection-list">
                    {participants.map(participant => (
                      <label
                        key={participant.userId}
                        htmlFor={participant.userId}
                        className="px-3 py-2 grid grid-cols-[20px_36px_1fr] items-center gap-3 rounded-lg border border-border"
                      >
                        <Checkbox
                          id={participant.userId}
                          checked={selectedParticipantIds.includes(participant.userId)}
                          onCheckedChange={() => toggleParticipant(participant.userId)}
                          data-testid={`participant-checkbox-${participant.userId}`}
                        />

                        <Avatar className="size-9 text-xs">
                          <AvatarImage src={resolveMediaUrl(participant.avatar.url)} alt={participant.name} />
                          <AvatarFallback style={{ backgroundColor: participant.avatar.color }}>
                            {participant.avatar.initials}
                          </AvatarFallback>
                        </Avatar>

                        <span className="text-sm truncate">{participant.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </FieldSet>
            </FieldGroup>

            <div className="flex flex-col gap-4">
              <Button
                type="submit"
                variant="default"
                className="w-full"
                data-testid="save-trip-permissions-button"
                disabled={isSaving}
              >
                {t('Save')}
              </Button>

              <Button type="button" variant="secondary" className="w-full" asChild>
                <Link to="..">{t('Back')}</Link>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
