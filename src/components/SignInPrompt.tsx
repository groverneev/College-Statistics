"use client";

import { useEffect, useRef, useState } from "react";
import {
  RESEND_COOLDOWN_SECONDS,
  sendEmailCode,
  signInWithGoogle,
  verifyEmailCode,
} from "@/lib/auth-actions";

interface SignInPromptProps {
  open: boolean;
  onClose: () => void;
  icon?: string;
  title?: string;
  description?: string;
}

const inputClass =
  "w-full min-h-11 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400";
const primaryButtonClass =
  "w-full min-h-11 rounded-lg bg-gray-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-900 disabled:bg-gray-400";

export default function SignInPrompt({
  open,
  onClose,
  icon = "🔖",
  title = "Sign in to save schools",
  description = "Create your free college list and organize schools as Reach, Target, or Safety.",
}: SignInPromptProps) {
  const [step, setStep] = useState<"start" | "code">("start");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const codeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) return;
    setStep("start");
    setCode("");
    setError(null);
    setResent(false);
  }, [open]);

  useEffect(() => {
    if (step === "code") codeInputRef.current?.focus();
  }, [step]);

  if (!open) return null;

  async function sendCode(isResend: boolean) {
    setBusy(true);
    setError(null);
    const message = await sendEmailCode(email.trim());
    setBusy(false);
    if (message) {
      setError(message);
      return;
    }
    setStep("code");
    setCode("");
    setResent(isResend);
    setResendIn(RESEND_COOLDOWN_SECONDS);
  }

  async function verify() {
    setBusy(true);
    setError(null);
    const message = await verifyEmailCode(email.trim(), code);
    if (message) {
      setBusy(false);
      setError(message);
      return;
    }
    window.location.reload();
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-prompt-title"
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white rounded-2xl shadow-xl p-6 text-center">
        {step === "start" ? (
          <>
            <div className="text-4xl mb-3">{icon}</div>
            <h2 id="signin-prompt-title" className="text-lg font-semibold text-gray-800 mb-2">
              {title}
            </h2>
            <p className="text-sm text-gray-500 mb-6">{description}</p>

            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="w-full min-h-11 flex items-center justify-center space-x-2 bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="my-4 flex items-center gap-3 text-xs text-gray-400">
              <div className="h-px flex-1 bg-gray-200" />
              or
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendCode(false);
              }}
              className="space-y-3 text-left"
            >
              <label htmlFor="signin-email" className="sr-only">
                Email address
              </label>
              <input
                id="signin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
              <button type="submit" disabled={busy} className={primaryButtonClass}>
                {busy ? "Sending…" : "Email me a sign-in code"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 id="signin-prompt-title" className="text-lg font-semibold text-gray-800 mb-2">
              Check your email
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              {resent ? "We sent a new code to " : "We sent a 6-digit code to "}
              <span className="font-medium text-gray-700 break-all">{email.trim()}</span>. It
              expires in 10 minutes.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                verify();
              }}
              className="space-y-3"
            >
              <label htmlFor="signin-code" className="sr-only">
                Sign-in code
              </label>
              <input
                id="signin-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                ref={codeInputRef}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className={`${inputClass} text-center text-lg tracking-[0.4em] tabular-nums`}
              />
              <button
                type="submit"
                disabled={busy || code.length !== 6}
                className={primaryButtonClass}
              >
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <div className="mt-3 flex justify-between text-sm">
              <button
                type="button"
                onClick={() => {
                  setStep("start");
                  setError(null);
                }}
                className="min-h-11 text-gray-500 hover:text-gray-800"
              >
                Use a different email
              </button>
              <button
                type="button"
                disabled={busy || resendIn > 0}
                onClick={() => sendCode(true)}
                className="min-h-11 text-gray-500 tabular-nums hover:text-gray-800 disabled:text-gray-300"
              >
                {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
              </button>
            </div>
          </>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full min-h-11 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}
