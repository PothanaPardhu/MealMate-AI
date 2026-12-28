"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { postJson } from "../../lib/client/http";
import {
  validateLogin,
  type FieldErrors,
  type LoginFields,
} from "../../lib/client/auth-validation";
import { useSession } from "./SessionProvider";

export function LoginForm() {
  const router = useRouter();
  const { refreshSession } = useSession();
  const [fields, setFields] = useState<LoginFields>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError("");
    const nextErrors = validateLogin(fields);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const result = await postJson<{ user: { id: string; email: string } }>(
      "/api/auth/login",
      {
        email: fields.email.trim().toLowerCase(),
        password: fields.password,
      },
    );
    setSubmitting(false);
    if (!result.ok) {
      setApiError(result.error);
      return;
    }
    await refreshSession();
    router.replace("/dashboard");
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {apiError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {apiError}
        </div>
      )}
      <div>
        <label htmlFor="login-email" className="text-sm font-bold text-[#1f1f1f]">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={fields.email}
          onChange={(event) => setFields((value) => ({ ...value, email: event.target.value }))}
          placeholder="you@example.com"
          className="tg-input mt-2 w-full px-4 text-sm"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-error" : undefined}
        />
        {errors.email && (
          <p id="login-email-error" className="mt-2 text-xs font-semibold text-red-700">
            {errors.email}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="login-password" className="text-sm font-bold text-[#1f1f1f]">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          value={fields.password}
          onChange={(event) => setFields((value) => ({ ...value, password: event.target.value }))}
          placeholder="Enter your password"
          className="tg-input mt-2 w-full px-4 text-sm"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "login-password-error" : undefined}
        />
        {errors.password && (
          <p id="login-password-error" className="mt-2 text-xs font-semibold text-red-700">
            {errors.password}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="tg-button-primary w-full px-5 text-sm"
      >
        {submitting ? "Signing in..." : "Sign in"}
      </button>
      <Link
        href="/"
        className="tg-button-secondary inline-flex w-full items-center justify-center gap-2 px-5 text-sm"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M3 11.5 12 4l9 7.5" />
          <path d="M5.5 10v9.5h13V10" />
        </svg>
        Back to launch page
      </Link>
      <p className="text-center text-sm text-[#6b6b6b]">
        New to Twiggy?{" "}
        <Link
          href="/register"
          className="font-bold text-[#c2410c] hover:text-[#ea580c]"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
