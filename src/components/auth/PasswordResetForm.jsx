"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Leaf } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import PasswordInput from "./PasswordInput";

export default function PasswordResetForm({ mode }) {
  const isRequest = mode === "request";
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    if (!isRequest && formData.get("password") !== formData.get("confirmPassword")) {
      setMessage("Passwords do not match. Please check and try again.");
      setMessageType("error");
      return;
    }

    setMessage("");
    setIsSubmitting(true);

    try {
      let result;

      if (isRequest) {
        const email = String(formData.get("email") || "").trim().toLowerCase();
        result = await authClient.requestPasswordReset({
          email,
          redirectTo: `${window.location.origin}/reset-password`,
        });
      } else {
        const token = new URLSearchParams(window.location.search).get("token");
        if (!token) {
          setMessage("This reset link is invalid or expired. Request a new one.");
          setMessageType("error");
          return;
        }

        result = await authClient.resetPassword({
          newPassword: String(formData.get("password") || ""),
          token,
        });
      }

      if (result.error) {
        setMessage(result.error.message || "Password reset could not be completed. Please try again.");
        setMessageType("error");
        return;
      }

      setMessageType("success");
      setMessage(isRequest
        ? result.data?.message || "If an account uses that email, a reset link will be sent."
        : "Your password has been reset. You can now sign in.");
      if (!isRequest) {
        setIsComplete(true);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Password reset could not be completed.");
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#edf4e9] px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 -top-32 h-80 w-80 rounded-full bg-[#2f7d4f]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 rounded-full bg-[#f3bb45]/15 blur-3xl" />

      <section className="relative w-full max-w-md rounded-[28px] border border-[#174f38]/10 bg-white p-7 shadow-[0_24px_70px_rgba(27,40,32,0.12)] sm:p-10">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm font-bold text-[#68766d] transition hover:text-[#174f38]">
          <ArrowLeft size={17} /> Back to sign in
        </Link>

        <Link href="/" className="mt-8 flex w-fit items-center gap-2" aria-label="KrishiHaat home">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#174f38] text-white">
            <Leaf size={22} strokeWidth={2.4} />
          </span>
          <span className="text-xl font-black tracking-tight text-[#174f38]">KrishiHaat</span>
        </Link>

        <p className="eyebrow mt-8">Account recovery</p>
        <h1 className="mt-2 text-3xl font-black text-[#174f38]">
          {isRequest ? "Forgot your password?" : "Set a new password"}
        </h1>
        <p className="mt-2 leading-7 text-[#68766d]">
          {isRequest
            ? "Enter the email address linked to your account. We will send a secure reset link if it matches."
            : "Choose a new password for your KrishiHaat account."}
        </p>

        {!isComplete && (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {isRequest ? (
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-[#1b2820]">Email address</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                />
              </label>
            ) : (
              <>
                <div className="block">
                  <label htmlFor="new-password" className="mb-2 block text-sm font-bold text-[#1b2820]">New password</label>
                  <PasswordInput
                    id="new-password"
                    name="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                  />
                  <span className="mt-2 block text-xs text-[#68766d]">Use 8 to 128 characters.</span>
                </div>
                <div className="block">
                  <label htmlFor="confirm-new-password" className="mb-2 block text-sm font-bold text-[#1b2820]">Confirm new password</label>
                  <PasswordInput
                    id="confirm-new-password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                  />
                </div>
              </>
            )}

            {message && (
              <p
                role={messageType === "error" ? "alert" : "status"}
                aria-live="polite"
                className={`rounded-xl p-3 text-sm leading-6 ${
                  messageType === "error"
                    ? "bg-[#fff7e6] text-[#765b22]"
                    : "bg-[#edf4e9] text-[#174f38]"
                }`}
              >
                {message}
              </p>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:pointer-events-none disabled:opacity-60">
              {isSubmitting ? "Please wait..." : isRequest ? "Send reset link" : "Reset password"} <ArrowRight size={18} />
            </button>
          </form>
        )}

        {isComplete && (
          <p role="status" aria-live="polite" className="mt-6 rounded-xl bg-[#edf4e9] p-3 text-sm leading-6 text-[#174f38]">
            {message}
          </p>
        )}

        <p className="mt-7 text-center text-sm text-[#68766d]">
          Remembered your password?{" "}
          <Link href="/login" className="font-black text-[#174f38] hover:text-[#2f7d4f]">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
