"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, GraduationCap, Loader2, Lock, Mail, AlertCircle } from "lucide-react";
import { loginAction } from "@/lib/actions/auth";
import { useActionForm } from "@/components/useActionForm";

export default function LoginPage() {
  const { state, pending, handleSubmit } = useActionForm(loginAction);
  const [show, setShow] = useState(false);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8 lg:flex-row">
      <div className="hidden flex-1 flex-col justify-center lg:flex">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-white"><GraduationCap className="h-7 w-7" /></span>
        <h1 className="mt-6 text-4xl font-extrabold leading-tight text-[#0B1F3A]">Bon retour sur NEXORA</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
          Reprenez vos formations où vous les aviez laissées, échangez avec la communauté et progressez chaque jour.
        </p>
        <ul className="mt-6 space-y-3 text-sm text-slate-700">
          <li>✓ Accès à vos formations et à votre progression</li>
          <li>✓ Classes en direct et groupes d'études</li>
          <li>✓ Certificats de réussite téléchargeables</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-md self-center rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Connexion</h2>
        <p className="mt-1 text-sm text-slate-500">Entrez vos identifiants pour accéder à votre espace.</p>

        {state?.error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
          </div>
        )}

        <label className="mt-6 block text-sm font-semibold text-slate-700">Adresse e-mail</label>
        <div className="relative mt-1.5">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="email" type="email" required placeholder="vous@exemple.com" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </div>

        <label className="mt-4 block text-sm font-semibold text-slate-700">Mot de passe</label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="password" type={show ? "text" : "password"} required placeholder="••••••••" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Afficher ou masquer le mot de passe">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-slate-600">
            <input type="checkbox" name="remember" className="h-4 w-4 rounded accent-blue-600" /> Se souvenir de moi
          </label>
          <Link href="/mot-de-passe-oublie" className="font-semibold text-blue-600 hover:text-blue-800">Mot de passe oublié ?</Link>
        </div>

        <button disabled={pending} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Se connecter
        </button>

        <p className="mt-5 text-center text-sm text-slate-600">
          Pas encore de compte ?{" "}
          <Link href="/register" className="font-bold text-blue-600 hover:text-blue-800">Créer un compte gratuit</Link>
        </p>
        <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500 ring-1 ring-slate-200">
          <strong className="text-slate-700">Comptes de démonstration :</strong> demo@nexora.ma ou karim.benali@nexora.ma — mot de passe : <code className="font-semibold text-slate-700">Nexora2026!</code>
        </div>
      </form>
    </div>
  );
}
