"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, UploadCloud } from "lucide-react";
import { createResourceAction } from "@/lib/actions/offers";
import { useActionForm } from "@/components/useActionForm";

export default function ResourceUploadForm() {
  const { state, pending, handleSubmit } = useActionForm(createResourceAction);
  const [open, setOpen] = useState(false);
  const inputCls = "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#122c52]">
        <UploadCloud className="h-4 w-4" /> Partager une ressource
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-lg font-extrabold text-[#0B1F3A]">Partager une ressource</h3>
      {state?.error && <p className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}</p>}
      {state?.ok && <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"><CheckCircle2 className="h-4 w-4" /> {state.message}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="text-sm font-semibold text-slate-700">Titre *</label><input name="title" required placeholder="Ex. : Résumé — Bases de Python" className={`${inputCls} mt-1.5`} /></div>
        <div className="sm:col-span-2"><label className="text-sm font-semibold text-slate-700">Description *</label><textarea name="description" required rows={3} placeholder="Décrivez le contenu de la ressource…" className={`${inputCls} mt-1.5`} /></div>
        <div><label className="text-sm font-semibold text-slate-700">Catégorie</label><input name="category" placeholder="Bureautique, Programmation…" className={`${inputCls} mt-1.5`} /></div>
        <div><label className="text-sm font-semibold text-slate-700">Spécialité</label><input name="specialty" placeholder="Data, Réseaux…" className={`${inputCls} mt-1.5`} /></div>
        <div><label className="text-sm font-semibold text-slate-700">Fichier (PDF, doc, max 5 Mo)</label><input type="file" name="file" accept=".pdf,.doc,.docx,.txt,.md,.xls,.xlsx,.ppt,.pptx,.zip" className={`${inputCls} mt-1.5`} /></div>
        <div><label className="text-sm font-semibold text-slate-700">Ou URL externe</label><input name="externalUrl" type="url" placeholder="https://…" className={`${inputCls} mt-1.5`} /></div>
      </div>
      <div className="mt-5 flex gap-3">
        <button disabled={pending} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">{pending && <Loader2 className="h-4 w-4 animate-spin" />} Publier la ressource</button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-slate-700">Annuler</button>
      </div>
    </form>
  );
}
