"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, GraduationCap, Loader2, Lock, Mail, User } from "lucide-react";
import { registerAction } from "@/lib/actions/auth";
import { useActionForm } from "@/components/useActionForm";

export default function RegisterPage() {
  const { state, pending, handleSubmit } = useActionForm(registerAction);
  const [show, setShow] = useState(false);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8 lg:flex-row">
      <div className="hidden flex-1 flex-col justify-center lg:flex">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-white"><GraduationCap className="h-7 w-7" /></span>
        <h1 className="mt-6 text-4xl font-extrabold leading-tight text-[#0B1F3A]">Rejoignez NEXORA</h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
          Créez votre compte gratuit en moins d'une minute et commencez à apprendre dès aujourd'hui.
        </p>
        <ul className="mt-6 space-y-3 text-sm text-slate-700">
          <li>✓ Plus de 12 formations, dont de nombreuses gratuites</li>
          <li>✓ Groupes d'études et communauté active</li>
          <li>✓ Stages et emplois adaptés à votre profil</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-md self-center rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Créer un compte</h2>
        <p className="mt-1 text-sm text-slate-500">Déjà inscrit ? <Link href="/login" className="font-bold text-blue-600">Connectez-vous</Link></p>

        {state?.error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
          </div>
        )}

        <label className="mt-5 block text-sm font-semibold text-slate-700">Nom complet</label>
        <div className="relative mt-1.5">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="fullName" required placeholder="Votre nom complet" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </div>

        <label className="mt-4 block text-sm font-semibold text-slate-700">Adresse e-mail</label>
        <div className="relative mt-1.5">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="email" type="email" required placeholder="vous@exemple.com" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </div>

        <label className="mt-4 block text-sm font-semibold text-slate-700">Mot de passe (8 caractères minimum)</label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="password" type={show ? "text" : "password"} required placeholder="••••••••" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Afficher ou masquer le mot de passe">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <label className="mt-4 block text-sm font-semibold text-slate-700">Confirmer le mot de passe</label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input name="confirmPassword" type={show ? "text" : "password"} required placeholder="••••••••" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </div>

        <label className="mt-4 block text-sm font-semibold text-slate-700">Type de compte</label>
        <div className="mt-1.5 grid grid-cols-2 gap-3">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium has-checked:border-blue-500 has-checked:bg-blue-50">
            <input type="radio" name="role" value="apprenant" defaultChecked className="accent-blue-600" /> Apprenant
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium has-checked:border-blue-500 has-checked:bg-blue-50">
            <input type="radio" name="role" value="formateur" className="accent-blue-600" /> Formateur
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">Les comptes administrateurs sont créés uniquement par l'administration.</p>

        <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
          <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 rounded accent-blue-600" />
          J'accepte les <Link href="/conditions" className="font-semibold text-blue-600">conditions d'utilisation</Link> et la <Link href="/confidentialite" className="font-semibold text-blue-600">politique de confidentialité</Link>.
        </label>

        <button disabled={pending} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Créer mon compte
        </button>
      </form>
    </div>
  );
}
