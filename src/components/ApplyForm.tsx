"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { applyToOfferAction } from "@/lib/actions/offers";
import { useActionForm } from "@/components/useActionForm";

export default function ApplyForm({ offerType, offerId, title }: { offerType: "stage" | "emploi"; offerId: string; title: string }) {
  const { state, pending, handleSubmit } = useActionForm(applyToOfferAction);
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">
        Postuler à cette offre
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-2xl bg-[#F5F7FB] p-4 ring-1 ring-slate-200">
      <input type="hidden" name="offerType" value={offerType} />
      <input type="hidden" name="offerId" value={offerId} />
      <h4 className="font-bold text-[#0B1F3A]">Postuler : {title}</h4>
      {state?.error && <p className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}</p>}
      {state?.ok && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"><CheckCircle2 className="h-4 w-4" /> {state.message}</p>}
      <div>
        <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Lettre de motivation *</label>
        <textarea name="message" required rows={4} placeholder="Présentez-vous, vos motivations et vos compétences…" className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
      </div>
      <div>
        <label className="text-xs font-bold uppercase tracking-wide text-slate-500">CV (PDF, max 2 Mo)</label>
        <input type="file" name="cv" accept=".pdf,.doc,.docx" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none" />
      </div>
      <div className="flex gap-2">
        <button disabled={pending} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Envoyer la candidature
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700">Annuler</button>
      </div>
    </form>
  );
}
