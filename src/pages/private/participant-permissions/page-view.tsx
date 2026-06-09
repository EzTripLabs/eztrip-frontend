import { Link, useNavigate } from '@tanstack/react-router'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { ParticipantPermissionsPageLoading } from './_components/participant-permissions-page-loading'
import type { useParticipantPermissionsPageModel } from './page-model'

export const ParticipantPermissionsPageView = ({
  tripSummary,
  participant,
  form,
  handleSubmit,
  groupedPermissions,
  isLoading,
  isSaving,
}: ReturnType<typeof useParticipantPermissionsPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  if (isLoading) {
    return <ParticipantPermissionsPageLoading />
  }

  if (!tripSummary) {
    navigate({
      to: '/trips/$tripId/not-found',
      params: params => params,
      from: '/trips/$tripId/participants/$participantId/permissions',
    })
    return
  }

  if (!participant) {
    return null
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Participant permissions')} goBackTo="/trips/$tripId/participants" />

      <form
        className="w-full max-w-xl h-full p-4 flex flex-col gap-10 overflow-y-auto scrollbar-hidden"
        onSubmit={handleSubmit}
      >
        <FieldGroup className="max-sm:flex-1" data-testid="participant-permissions-form">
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
        </FieldGroup>

        <div className="flex flex-col md:flex-row-reverse gap-4">
          <Button type="submit" variant="default" data-testid="save-participant-permissions-button" disabled={isSaving}>
            {t('Save')}
          </Button>

          <Button type="button" variant="secondary" asChild>
            <Link to="../.." from="/trips/$tripId/participants/$participantId/permissions">
              {t('Back')}
            </Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
