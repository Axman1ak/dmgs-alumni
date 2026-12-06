"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { login, type AuthState } from "../actions";
import { AuthCard, FormNotice } from "@/components/auth/AuthCard";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { PasswordField } from "@/components/auth/PasswordField";

const initial: AuthState = {};

export default function LoginPage() {
  const [state, action] = useFormState(login, initial);
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    setConfirmed(new URLSearchParams(window.location.search).has("confirmed"));
  }, []);

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to the old students community">
      {confirmed && !state.error && <FormNotice>Your email is confirmed. Sign in below.</FormNotice>}
      {state.error && <FormNotice tone="error">{state.error}</FormNotice>}
      <form action={action}>
        <div className="mb-5">
          <label htmlFor="email" className="field-label">
            Email address
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required className="field-input" />
        </div>
        <PasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          required
        />
        <SubmitButton>Sign in</SubmitButton>
      </form>

      <p className="mt-6 text-center font-sans text-[13px] text-ink-muted">
        <Link href="/reset-password" className="font-medium text-emerald-700 hover:underline">
          Forgot your password?
        </Link>
      </p>
      <p className="mt-2 text-center font-sans text-[13px] text-ink-muted">
        New to the association?{" "}
        <Link href="/signup" className="font-medium text-emerald-700 hover:underline">
          Request membership
        </Link>
      </p>
    </AuthCard>
  );
}
