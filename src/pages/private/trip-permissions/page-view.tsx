import { Link, useNavigate } from '@tanstack/react-router'
import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { ParticipantToggle } from '@/components/participant-toggle'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { TripPermissionsPageLoading } from './_components/trip-permissions-page-loading'
import type { useTripPermissionsPageModel } from './page-model'

export const TripPermissionsPageView = ({
  tripSummary,
  form,
  handleSubmit,
  groupedPermissions,
  participants,
  applyToAllParticipants,
  selectedParticipantIds,
  toggleParticipant,
  isLoading,
  isSaving,
}: ReturnType<typeof useTripPermissionsPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const applyAllId = useId()

  if (isLoading) {
    return <TripPermissionsPageLoading />
  }

  if (!tripSummary) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId/settings/permissions' })
    return
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Trip permissions')} goBackTo="/trips/$tripId/settings" />

      <form
        className="w-full max-w-4xl h-full p-4 flex flex-col gap-10 overflow-y-auto scrollbar-hidden"
        onSubmit={handleSubmit}
      >
        <FieldGroup className="max-sm:flex-1" data-testid="trip-permissions-form">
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
                  <ParticipantToggle
                    key={participant.userId}
                    participant={participant}
                    isSelected={selectedParticipantIds.includes(participant.userId)}
                    onToggle={() => toggleParticipant(participant.userId)}
                  />
                ))}
              </div>
            )}
          </FieldSet>
        </FieldGroup>

        <div className="flex flex-col md:flex-row-reverse gap-4">
          <Button type="submit" variant="default" data-testid="save-trip-permissions-button" disabled={isSaving}>
            {t('Save')}
          </Button>

          <Button type="button" variant="secondary" asChild>
            <Link to=".." replace>
              {t('Back')}
            </Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
