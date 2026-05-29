import { Link, useNavigate } from '@tanstack/react-router'
import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DateRangePicker } from '@/components/date-range-picker'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { TripDetailsPageLoading } from './_components/trip-details-page-loading'
import type { useTripDetailsPageModel } from './page-model'

export const TripDetailsPageView = ({
  tripSummary,
  form,
  handleSubmit,
  isLoading,
  canSave,
}: ReturnType<typeof useTripDetailsPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const nameId = useId()
  const destinationId = useId()

  if (isLoading) {
    return <TripDetailsPageLoading />
  }

  if (!tripSummary) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId/settings/details' })
    return
  }

  return (
    <div className="h-dvh flex md:items-center justify-center">
      <div className="h-full md:max-h-9/10 w-full md:max-w-180 md:p-4 flex flex-col items-center md:bg-card md:border border-border md:rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <PageHeader title={t('Trip informations')} goBackTo="/trips/$tripId/settings" />

        <div className="w-full h-full py-4 md:p-2 px-4 flex flex-col gap-6 overflow-y-auto">
          <form className="flex-1 flex flex-col gap-10" onSubmit={handleSubmit}>
            <FieldGroup className="flex-1" data-testid="trip-details-form">
              <Field>
                <FieldLabel htmlFor={nameId}>{t('Name')}</FieldLabel>

                <Input
                  id={nameId}
                  type="text"
                  placeholder={t('Give the trip a name')}
                  data-testid="name-input"
                  {...form.register('name')}
                />

                <FieldError data-testid="name-error">{t(form.formState.errors.name?.message ?? '')}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor={destinationId}>{t('Destination')}</FieldLabel>

                <Input
                  id={destinationId}
                  type="text"
                  placeholder={t('What is the destination of the trip?')}
                  data-testid="destination-input"
                  {...form.register('destination')}
                />

                <FieldError data-testid="destination-error">
                  {t(form.formState.errors.destination?.message ?? '')}
                </FieldError>
              </Field>

              <Field>
                <FieldLabel>{t('Period')}</FieldLabel>

                <Controller
                  control={form.control}
                  name="period"
                  render={({ field: { onChange, value } }) => (
                    <DateRangePicker
                      placeholder={t('Select a date for the trip')}
                      selected={{
                        from: value?.startDate,
                        to: value?.endDate,
                      }}
                      onChange={dateRange => {
                        onChange({ startDate: dateRange?.from, endDate: dateRange?.to })
                      }}
                    />
                  )}
                />

                <FieldError data-testid="period-error">
                  {t(
                    form.formState.errors.period?.message ??
                      form.formState.errors.period?.startDate?.message ??
                      form.formState.errors.period?.endDate?.message ??
                      '',
                  )}
                </FieldError>
              </Field>
            </FieldGroup>

            <div className="flex flex-col gap-4">
              <Button type="submit" className="w-full" data-testid="save-trip-details-button" disabled={!canSave}>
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
