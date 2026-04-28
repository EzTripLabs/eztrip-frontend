import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DateRangePicker } from '@/components/date-range-picker'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { FormStepsIndicator } from './_components/form-steps-indicator'
import type { useCreateTripModel } from './page-model'

export const CreateTripPageView = ({
  register,
  control,
  handleSubmit,
  errors,
  step,
  maxStep,
  backStep,
  groupedPermissions,
}: ReturnType<typeof useCreateTripModel>) => {
  const { t } = useTranslation()

  const nameId = useId()
  const destinationId = useId()

  return (
    <div className="h-dvh flex md:items-center justify-center">
      <div className="h-full md:max-h-9/10 w-full md:max-w-180 md:p-4 flex flex-col items-center gap-4 md:bg-card md:border border-border md:rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <div className="w-full h-full py-8 md:p-2 px-4 flex flex-col gap-6 overflow-y-auto">
          <FormStepsIndicator step={step - 1} maxStep={maxStep} />

          <form className="flex-1 flex flex-col gap-10" onSubmit={handleSubmit}>
            {/* STEP 1 */}
            {step === 1 && (
              <FieldGroup className="flex-1" data-testid="form-step-1">
                <Field>
                  <FieldLabel htmlFor={nameId}>{t('Name')}</FieldLabel>

                  <Input
                    id={nameId}
                    type="text"
                    placeholder={t('Give the trip a name')}
                    data-testid="name-input"
                    {...register('name')}
                  />

                  <FieldError data-testid="name-error">{t(errors.name?.message ?? '')}</FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor={destinationId}>{t('Destination')}</FieldLabel>

                  <Input
                    id={destinationId}
                    type="text"
                    placeholder={t('What is the destination of the trip?')}
                    data-testid="destination-input"
                    {...register('destination')}
                  />

                  <FieldError data-testid="destination-error">{t(errors.destination?.message ?? '')}</FieldError>
                </Field>

                <Field>
                  <FieldLabel>{t('Period')}</FieldLabel>

                  <Controller
                    control={control}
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
                      errors.period?.message ??
                        errors.period?.startDate?.message ??
                        errors.period?.endDate?.message ??
                        '',
                    )}
                  </FieldError>
                </Field>
              </FieldGroup>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <FieldGroup className="flex-1" data-testid="form-step-2">
                <div className="flex flex-col items-center gap-2 text-center">
                  <FieldLegend className="m-0">
                    {t('Define what each participant can do on the trip, with adjustable permissions')}
                  </FieldLegend>

                  <FieldDescription>({t('Permissions can be changed individually later')})</FieldDescription>
                </div>

                {groupedPermissions.map(({ groupLabel, permissions }) => (
                  <FieldSet key={groupLabel}>
                    <FieldLegend>{t(groupLabel)}</FieldLegend>

                    <div className="pl-2 flex flex-col gap-2">
                      {permissions.map(({ label, permission }) => (
                        <Field key={permission} orientation="horizontal">
                          <FieldLabel className="text-muted-foreground">{t(label)}</FieldLabel>

                          <Controller
                            control={control}
                            name="permissions"
                            render={({ field: { value, onChange } }) => (
                              <Switch
                                checked={value[permission]}
                                onCheckedChange={v => {
                                  value[permission] = v

                                  onChange(value)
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
            )}

            <div className="flex flex-col gap-4">
              <Button type="submit" variant="default" className="w-full" data-testid="submit-button">
                {t(step === maxStep ? 'Finish' : 'Next')}
              </Button>

              <Button type="button" variant="secondary" className="w-full" onClick={backStep} data-testid="back-button">
                {t('Back')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
