import { notFound } from "next/navigation";
import { db } from "@/db";
import { certificates, programs, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { GraduationCap, Printer } from "lucide-react";

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const [cert] = await db.select().from(certificates).where(eq(certificates.id, id)).limit(1);
  if (!cert || cert.userId !== user.id) notFound();
  const [program] = await db.select().from(programs).where(eq(programs.id, cert.programId)).limit(1);
  if (!program) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-4 flex justify-end print:hidden">
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-full bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white">
          <Printer className="h-4 w-4" /> Imprimer / Enregistrer en PDF
        </button>
      </div>
      <div className="overflow-hidden rounded-3xl bg-white p-8 shadow-lg ring-4 ring-blue-100 sm:p-12">
        <div className="flex items-center justify-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-white"><GraduationCap className="h-7 w-7" /></span>
          <div className="text-left">
            <p className="text-xl font-extrabold tracking-tight text-[#0B1F3A]">NEXORA</p>
            <p className="text-[10px] font-bold tracking-[0.22em] text-blue-600">LEARN · CONNECT · GROW</p>
          </div>
        </div>
        <div className="mt-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400">Certificat de réussite</p>
          <p className="mt-6 text-sm text-slate-500">Ce certificat atteste que</p>
          <p className="mt-2 text-3xl font-extrabold text-[#0B1F3A]">{user.fullName}</p>
          <p className="mt-4 text-sm text-slate-500">a suivi et terminé avec succès la formation</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">{program.title}</p>
          <p className="mt-3 text-sm text-slate-500">Durée : {program.durationHours} heures · Niveau : {program.level}</p>
        </div>
        <div className="mt-12 flex items-end justify-between border-t border-slate-200 pt-6">
          <div>
            <p className="text-xs text-slate-400">Délivré le</p>
            <p className="font-semibold text-[#0B1F3A]">{new Date(cert.issuedAt).toLocaleDateString("fr-FR")}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Code de vérification</p>
            <p className="font-mono font-bold text-blue-700">{cert.code}</p>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-slate-400 print:hidden">Astuce : utilisez « Enregistrer au format PDF » dans la boîte de dialogue d'impression.</p>
    </div>
  );
}
