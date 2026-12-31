"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { requestPasswordResetAction } from "@/lib/actions/auth";
import { useActionForm } from "@/components/useActionForm";

export default function ForgotPasswordPage() {
  const { state, pending, handleSubmit } = useActionForm(requestPasswordResetAction);
  return (
    <div className="mx-auto flex max-w-md px-4 py-16 sm:px-6">
      <form onSubmit={handleSubmit} className="w-full self-center rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Mot de passe oublié ?</h1>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          Saisissez l'adresse e-mail associée à votre compte. Si un compte existe, un lien de réinitialisation sera généré.
        </p>
        {state?.error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
          </div>
        )}
        {state?.ok && (
          <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-emerald-200">
            <p className="flex items-start gap-2 font-medium"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {state.message}</p>
            {state.resetLink && (
              <Link href={state.resetLink} className="mt-3 block break-all font-bold text-blue-700 underline">
                {state.resetLink}
              </Link>
            )}
          </div>
        )}
        <label className="mt-6 block text-sm font-semibold text-slate-700">Adresse e-mail</label>
        <div className="relative mt-1.5">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="email" type="email" required placeholder="vous@exemple.com" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </div>
        <button disabled={pending} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Envoyer le lien de réinitialisation
        </button>
        <p className="mt-5 text-center text-sm text-slate-600"><Link href="/login" className="font-bold text-blue-600">Retour à la connexion</Link></p>
      </form>
    </div>
  );
}
