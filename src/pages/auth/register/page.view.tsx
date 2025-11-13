import { useTranslation } from "react-i18next";
import type { useRegisterPageModel } from "./page.model";
import { EzTripIcon } from "@/components/eztrip-icon";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { InputWithLabel } from "@/components/ui/inputLabel";
import { useId } from "react";

export const RegisterPageView = ({
  register,
  handleSubmit,
  errors,
}: ReturnType<typeof useRegisterPageModel>) => {
  const { t } = useTranslation();
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();

  return (
    <main className="h-dvh px-4 flex items-center justify-center">
      <form
        data-testid="login-form"
        className="w-full p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl"
        onSubmit={handleSubmit}
      >
        <EzTripIcon className="h-20 w-auto" />

        <h1 data-testid="login-title">{t("Create your account")}</h1>

        <fieldset className="w-full gap-4">
          <InputWithLabel
            label={t("Name")}
            nameId={nameId}
            data-testid="name-input"
            type="name"
            placeholder={t("Name")}
            {...register("name")}
          />
          {errors.name?.message && (
            <div
              data-testid="Password-error"
              className="px-3 text-sm text-destructive"
            >
              {t(errors.name?.message)}
            </div>
          )}
        </fieldset>

        <fieldset className="w-full gap-4">
          <InputWithLabel
            label={t("Email")}
            nameId={emailId}
            data-testid="email-input"
            type="email"
            placeholder={t("Email")}
            {...register("email")}
          />
          {errors.email?.message && (
            <div
              data-testid="Password-error"
              className="px-3 text-sm text-destructive"
            >
              {t(errors.email?.message)}
            </div>
          )}
        </fieldset>

        <fieldset className="w-full gap-4">
          <InputWithLabel
            label={t("Password")}
            nameId={passwordId}
            data-testid="password-input"
            type="password"
            placeholder={t("Password")}
            {...register("password")}
          />
          {errors.password?.message && (
            <div
              data-testid="Password-error"
              className="px-3 text-sm text-destructive"
            >
              {t(errors.password?.message)}
            </div>
          )}
        </fieldset>

        <fieldset className="w-full gap-4">
          <InputWithLabel
            label={t("Confirm Password")}
            nameId={confirmPasswordId}
            data-testid="confirm-password-input"
            type="password"
            placeholder={t("Confirm Password")}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword?.message && (
            <div
              data-testid="confirmPassword-error"
              className="px-3 text-sm text-destructive"
            >
              {t(errors.confirmPassword?.message)}
            </div>
          )}
        </fieldset>

        <Button data-testid="submit-button" className="w-full">
          {t("Create Account")}
        </Button>

        <p className="text-accent-foreground">
          {t("Already have an account?")}{" "}
          <Link to="/login" data-testid="register-link" className="underline">
            {t("Sign in")}
          </Link>
        </p>
      </form>
    </main>
  );
};
