import Link from "next/link";
import { db } from "@/db";
import { internships, jobOffers } from "@/db/schema";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { Badge, EmptyState, SectionHeading } from "@/components/ui";
import ApplyForm from "@/components/ApplyForm";
import { Briefcase, Building2, CalendarDays, Clock, MapPin, Search, Wrench } from "lucide-react";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; ville?: string; type?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const ville = (params.ville ?? "").trim();
  const type = (params.type ?? "tous");
  const user = await getSessionUser();

  const stageConds = [eq(internships.status, "ouverte")];
  const jobConds = [eq(jobOffers.status, "ouverte")];
  if (q) {
    stageConds.push(or(ilike(internships.title, `%${q}%`), ilike(internships.company, `%${q}%`), ilike(internships.description, `%${q}%`))!);
    jobConds.push(or(ilike(jobOffers.title, `%${q}%`), ilike(jobOffers.company, `%${q}%`), ilike(jobOffers.description, `%${q}%`))!);
  }
  if (ville) {
    stageConds.push(ilike(internships.city, `%${ville}%`));
    jobConds.push(ilike(jobOffers.city, `%${ville}%`));
  }
  const stageRows = type === "emploi" ? [] : await db.select().from(internships).where(and(...stageConds)).orderBy(desc(internships.createdAt));
  const jobRows = type === "stage" ? [] : await db.select().from(jobOffers).where(and(...jobConds)).orderBy(desc(jobOffers.createdAt));

  const inputCls = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Carrières"
        title="Stages & opportunités d'emploi"
        text="Postulez directement depuis la plateforme : votre candidature et votre CV sont transmis à l'entreprise."
      />

      <form action="/emplois" className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Rechercher</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q} placeholder="Titre, entreprise, compétence…" className={`${inputCls} pl-9`} />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Ville</label>
          <input name="ville" defaultValue={ville} placeholder="Casablanca, Rabat…" className={inputCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Type d'offre</label>
          <select name="type" defaultValue={type} className={inputCls}>
            <option value="tous">Tous</option>
            <option value="stage">Stages</option>
            <option value="emploi">Emplois</option>
          </select>
        </div>
        <button className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">Rechercher</button>
      </form>

      <p className="mt-5 text-sm font-semibold text-slate-500">{stageRows.length + jobRows.length} offre(s) ouverte(s)</p>

      {stageRows.length === 0 && jobRows.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={<Briefcase className="h-7 w-7" />} title="Aucune offre trouvée" text="Aucune offre ne correspond à vos critères. Réessayez avec d'autres mots-clés." action={<Link href="/emplois" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">Voir toutes les offres</Link>} />
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {stageRows.map((s) => (
            <article key={s.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><Badge tone="green">Stage</Badge><Badge tone="blue">{s.city}</Badge>{s.duration && <Badge tone="gray">{s.duration}</Badge>}</div>
                  <h3 className="mt-2 text-lg font-extrabold text-[#0B1F3A]">{s.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><Building2 className="h-4 w-4" /> {s.company} · <MapPin className="h-4 w-4" /> {s.city}</p>
                </div>
                <p className="flex items-center gap-1.5 text-sm text-slate-500"><CalendarDays className="h-4 w-4 text-blue-600" /> Date limite : {new Date(s.deadline).toLocaleDateString("fr-FR")}</p>
              </div>
              <p className="mt-3 leading-relaxed text-slate-700">{s.description}</p>
              {s.skills && <p className="mt-3 text-sm text-slate-600"><strong className="text-[#0B1F3A]">Compétences :</strong> {s.skills}</p>}
              {user ? <ApplyForm offerType="stage" offerId={s.id} title={s.title} /> : <Link href="/login" className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">Se connecter pour postuler</Link>}
            </article>
          ))}
          {jobRows.map((j) => (
            <article key={j.id} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><Badge tone="amber">Emploi{j.contractType ? ` · ${j.contractType}` : ""}</Badge><Badge tone="blue">{j.city}</Badge>{j.salary && <Badge tone="gray">{j.salary}</Badge>}</div>
                  <h3 className="mt-2 text-lg font-extrabold text-[#0B1F3A]">{j.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><Building2 className="h-4 w-4" /> {j.company} · <MapPin className="h-4 w-4" /> {j.city}</p>
                </div>
                <p className="flex items-center gap-1.5 text-sm text-slate-500"><CalendarDays className="h-4 w-4 text-blue-600" /> Date limite : {new Date(j.deadline).toLocaleDateString("fr-FR")}</p>
              </div>
              <p className="mt-3 leading-relaxed text-slate-700">{j.description}</p>
              {j.skills && <p className="mt-3 text-sm text-slate-600"><strong className="text-[#0B1F3A]">Compétences :</strong> {j.skills}</p>}
              {user ? <ApplyForm offerType="emploi" offerId={j.id} title={j.title} /> : <Link href="/login" className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">Se connecter pour postuler</Link>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
