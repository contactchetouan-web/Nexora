"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { updateProfileAction } from "@/lib/actions/offers";
import { useActionForm } from "@/components/useActionForm";
import type { SafeUser } from "@/lib/auth";

const ROLE_LABEL: Record<string, string> = { apprenant: "Apprenant", formateur: "Formateur", admin: "Administrateur" };

export default function ProfileForm({ user }: { user: SafeUser }) {
  const { state, pending, handleSubmit } = useActionForm(updateProfileAction);
  const inputCls = "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Mon profil professionnel</h1>
        <span className="flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-200"><ShieldCheck className="h-3.5 w-3.5" /> {ROLE_LABEL[user.role] ?? user.role}</span>
      </div>
      <p className="mt-1 text-sm text-slate-500">Ces informations alimentent votre carte de membre et votre visibilité auprès de la communauté.</p>

      <form onSubmit={handleSubmit} className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        {state?.error && <p className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="h-4 w-4" /> {state.error}</p>}
        {state?.ok && <p className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"><CheckCircle2 className="h-4 w-4" /> {state.message}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="text-sm font-semibold text-slate-700">Nom complet *</label><input name="fullName" required defaultValue={user.fullName} className={`${inputCls} mt-1.5`} /></div>
          <div><label className="text-sm font-semibold text-slate-700">Adresse e-mail (non modifiable)</label><input type="email" disabled value={user.email} className={`${inputCls} mt-1.5 cursor-not-allowed bg-slate-50 text-slate-500`} /></div>
          <div><label className="text-sm font-semibold text-slate-700">Ville</label><input name="city" defaultValue={user.city ?? ""} placeholder="Casablanca, Rabat…" className={`${inputCls} mt-1.5`} /></div>
          <div><label className="text-sm font-semibold text-slate-700">Établissement / Université</label><input name="institution" defaultValue={user.institution ?? ""} placeholder="OFPPT, Université…" className={`${inputCls} mt-1.5`} /></div>
          <div><label className="text-sm font-semibold text-slate-700">Spécialité</label><input name="specialty" defaultValue={user.specialty ?? ""} placeholder="Développement, Data…" className={`${inputCls} mt-1.5`} /></div>
          <div><label className="text-sm font-semibold text-slate-700">Intérêts professionnels</label><input name="interests" defaultValue={user.interests ?? ""} placeholder="Web, IA, Design…" className={`${inputCls} mt-1.5`} /></div>
          <div className="sm:col-span-2"><label className="text-sm font-semibold text-slate-700">Compétences (séparées par des virgules)</label><input name="skills" defaultValue={user.skills ?? ""} placeholder="HTML, CSS, Excel, Python…" className={`${inputCls} mt-1.5`} /></div>
          <div className="sm:col-span-2"><label className="text-sm font-semibold text-slate-700">Biographie</label><textarea name="bio" rows={4} defaultValue={user.bio ?? ""} placeholder="Parlez de vous, de vos objectifs et de votre parcours…" className={`${inputCls} mt-1.5`} /></div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button disabled={pending} className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Enregistrer mes informations
          </button>
          <Link href="/dashboard" className="rounded-xl bg-slate-100 px-6 py-3 text-sm font-bold text-slate-700">Retour au tableau de bord</Link>
        </div>
      </form>
    </div>
  );
}
