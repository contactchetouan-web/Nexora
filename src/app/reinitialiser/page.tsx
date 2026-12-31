"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { resetPasswordAction, verifyResetToken } from "@/lib/actions/auth";
import { useActionForm } from "@/components/useActionForm";

function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [valid, setValid] = useState<boolean | null>(null);
  const [show, setShow] = useState(false);
  const { state, pending, handleSubmit } = useActionForm(resetPasswordAction);

  useEffect(() => {
    if (!token) { setValid(false); return; }
    verifyResetToken(token).then(setValid);
  }, [token]);

  if (valid === false) {
    return (
      <div className="rounded-2xl bg-red-50 px-5 py-4 text-sm font-medium text-red-700 ring-1 ring-red-200">
        Lien de réinitialisation invalide ou expiré. <Link href="/mot-de-passe-oublie" className="font-bold underline">Demandez un nouveau lien.</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <input type="hidden" name="token" value={token} />
      {state?.error && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
        </div>
      )}
      {state?.ok && (
        <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {state.message}{" "}
          <Link href="/login" className="font-bold underline">Se connecter</Link>
        </div>
      )}
      <div>
        <label className="block text-sm font-semibold text-slate-700">Nouveau mot de passe (8 caractères minimum)</label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="password" type={show ? "text" : "password"} required className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Afficher ou masquer le mot de passe">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-700">Confirmer le nouveau mot de passe</label>
        <input name="confirmPassword" type={show ? "text" : "password"} required className="mt-1.5 w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
      </div>
      <button disabled={pending || valid !== true} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Réinitialiser mon mot de passe
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Nouveau mot de passe</h1>
        <p className="mt-1 text-sm text-slate-500">Choisissez un nouveau mot de passe sécurisé.</p>
        <Suspense fallback={<p className="mt-6 text-sm text-slate-500">Vérification du lien…</p>}>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  );
}
