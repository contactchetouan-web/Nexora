"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { createGroupAction } from "@/lib/actions/community";
import { useActionForm } from "@/components/useActionForm";

export default function NewGroupPage() {
  const { state, pending, handleSubmit } = useActionForm(createGroupAction);
  const inputCls = "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Créer un groupe d'études</h1>
      <p className="mt-1 text-sm text-slate-500">Vous deviendrez administrateur du groupe et pourrez inviter des membres.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        {state?.error && <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="h-4 w-4" /> {state.error}</p>}
        <div><label className="text-sm font-semibold text-slate-700">Nom du groupe *</label><input name="name" required placeholder="Ex. : Python — niveau débutant" className={`${inputCls} mt-1.5`} /></div>
        <div><label className="text-sm font-semibold text-slate-700">Description *</label><textarea name="description" required rows={4} placeholder="Objectifs, rythme des sessions, règles du groupe…" className={`${inputCls} mt-1.5`} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="text-sm font-semibold text-slate-700">Spécialité</label><input name="specialty" placeholder="Développement, Data, Bureautique…" className={`${inputCls} mt-1.5`} /></div>
          <div>
            <label className="text-sm font-semibold text-slate-700">Niveau</label>
            <select name="level" defaultValue="debutant" className={`${inputCls} mt-1.5`}>
              <option value="debutant">Débutant</option>
              <option value="intermediaire">Intermédiaire</option>
              <option value="avance">Avancé</option>
            </select>
          </div>
        </div>
        <button disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Créer le groupe
        </button>
      </form>
    </div>
  );
}
