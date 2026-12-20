"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Leaf } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    if (isRegister) {
      if (formData.get("password") !== formData.get("confirmPassword")) {
        setMessage("Passwords do not match. Please check and try again.");
        return;
      }
    }

    setMessage("");
    setIsSubmitting(true);

    try {
      const email = String(formData.get("email") || "").trim().toLowerCase();
      const password = String(formData.get("password") || "");
      const result = isRegister
        ? await authClient.signUp.email({
            name: String(formData.get("name") || "").trim(),
            email,
            password,
            accountType: formData.get("accountType") === "operator" ? "operator" : "buyer",
            callbackURL: "/dashboard",
          })
        : await authClient.signIn.email({
            email,
            password,
            callbackURL: "/dashboard",
          });

      if (result.error) {
        setMessage(result.error.message || "Authentication failed. Please try again.");
        return;
      }

      if (!result.data) {
        setMessage("The server did not confirm the authentication request.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication request failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#edf4e9] px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 -top-32 h-80 w-80 rounded-full bg-[#2f7d4f]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 rounded-full bg-[#f3bb45]/15 blur-3xl" />

      <section className="relative w-full max-w-md rounded-[28px] border border-[#174f38]/10 bg-white p-7 shadow-[0_24px_70px_rgba(27,40,32,0.12)] sm:p-10">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#68766d] transition hover:text-[#174f38]">
          <ArrowLeft size={17} /> Back to home
        </Link>

        <Link href="/" className="mt-8 flex w-fit items-center gap-2" aria-label="KrishiHaat home">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#174f38] text-white">
            <Leaf size={22} strokeWidth={2.4} />
          </span>
          <span className="text-xl font-black tracking-tight text-[#174f38]">KrishiHaat</span>
        </Link>

        <p className="eyebrow mt-8">{isRegister ? "Join the harvest" : "Welcome back"}</p>
        <h1 className="mt-2 text-3xl font-black text-[#174f38]">
          {isRegister ? "Create your account" : "Sign in to KrishiHaat"}
        </h1>
        <p className="mt-2 leading-7 text-[#68766d]">
          {isRegister
            ? "Get started as a buyer or farmer and connect with fresh local harvests."
            : "Sign in to manage your harvests and pre-orders."}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {isRegister && (
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-[#1b2820]">Full name</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
              />
            </label>
          )}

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

          {isRegister && (
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-[#1b2820]">Account type</span>
              <select
                name="accountType"
                defaultValue="buyer"
                className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
              >
                <option value="buyer">Buyer</option>
                <option value="operator">Farmer / Operator</option>
              </select>
              <span className="mt-2 block text-xs text-[#68766d]">
                Operator tools require approval; choosing this option does not grant access.
              </span>
            </label>
          )}

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Password</span>
            <input
              type="password"
              name="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={8}
              required
              className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
            />
            {isRegister && <span className="mt-2 block text-xs text-[#68766d]">Use at least 8 characters.</span>}
          </label>

          {isRegister && (
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-[#1b2820]">Confirm password</span>
              <input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                minLength={8}
                required
                className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
              />
            </label>
          )}

          {message && (
            <p role="status" aria-live="polite" className="rounded-xl bg-[#fff7e6] p-3 text-sm leading-6 text-[#765b22]">
              {message}
            </p>
          )}

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:pointer-events-none disabled:opacity-60">
            {isSubmitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"} <ArrowRight size={18} />
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#68766d]">
          {isRegister ? "Already have an account?" : "New to KrishiHaat?"}{" "}
          <Link href={isRegister ? "/login" : "/register"} className="font-black text-[#174f38] hover:text-[#2f7d4f]">
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
