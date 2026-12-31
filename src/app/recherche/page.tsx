import Link from "next/link";
import { db } from "@/db";
import { internships, jobOffers, programs, resources, studyGroups } from "@/db/schema";
import { desc, ilike, or } from "drizzle-orm";
import { Avatar, Badge, EmptyState, ProgramCard, SectionHeading } from "@/components/ui";
import { BookOpen, Briefcase, FolderOpen, Search, Users } from "lucide-react";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q: raw } = await searchParams;
  const q = (raw ?? "").trim();

  if (!q) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Recherche</h1>
        <form action="/recherche" className="mt-5 flex gap-3">
          <input name="q" required placeholder="Ex. : Python, Excel, Data…" className="flex-1 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          <button className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white"><Search className="h-4 w-4" /> Rechercher</button>
        </form>
      </div>
    );
  }

  const like = `%${q}%`;
  const [progRows, resRows, groupRows, stageRows, jobRows] = await Promise.all([
    db.select().from(programs).where(or(ilike(programs.title, like), ilike(programs.description, like))).orderBy(desc(programs.createdAt)).limit(6),
    db.select().from(resources).where(or(ilike(resources.title, like), ilike(resources.description ?? "", like))).orderBy(desc(resources.createdAt)).limit(6),
    db.select().from(studyGroups).where(or(ilike(studyGroups.name, like), ilike(studyGroups.description ?? "", like))).limit(6),
    db.select().from(internships).where(or(ilike(internships.title, like), ilike(internships.company, like))).limit(4),
    db.select().from(jobOffers).where(or(ilike(jobOffers.title, like), ilike(jobOffers.company, like))).limit(4),
  ]);

  const total = progRows.length + resRows.length + groupRows.length + stageRows.length + jobRows.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Recherche" title={`Résultats pour « ${q} »`} text={`${total} résultat(s) trouvé(s) dans les formations, ressources, groupes et offres.`} />
      {total === 0 ? (
        <EmptyState icon={<Search className="h-7 w-7" />} title="Aucun résultat" text="Essayez d'autres mots-clés, par exemple « Python », « Excel » ou « Réseaux »." />
      ) : (
        <div className="space-y-12">
          {progRows.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#0B1F3A]"><BookOpen className="h-5 w-5 text-blue-600" /> Formations</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {progRows.map((p) => <ProgramCard key={p.id} program={{ ...p, isFree: p.isFree, price: p.price }} />)}
              </div>
            </section>
          )}
          {resRows.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#0B1F3A]"><FolderOpen className="h-5 w-5 text-blue-600" /> Ressources</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {resRows.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
                    <h3 className="font-bold text-[#0B1F3A]">{r.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{r.description}</p>
                    {r.fileData ? <a href={`/api/telecharger?resource=${r.id}`} className="mt-3 inline-block text-sm font-bold text-blue-600 hover:underline">Télécharger</a> : null}
                  </div>
                ))}
              </div>
            </section>
          )}
          {groupRows.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#0B1F3A]"><Users className="h-5 w-5 text-blue-600" /> Groupes d'études</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {groupRows.map((g) => (
                  <Link key={g.id} href={`/groupes/${g.id}`} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md">
                    <h3 className="font-bold text-[#0B1F3A]">{g.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{g.description}</p>
                    <p className="mt-3 text-xs font-semibold text-slate-500">{g.specialty ?? "Général"}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {(stageRows.length > 0 || jobRows.length > 0) && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#0B1F3A]"><Briefcase className="h-5 w-5 text-blue-600" /> Stages & emplois</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {stageRows.map((s) => (
                  <Link key={s.id} href="/emplois" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
                    <Badge tone="green">Stage</Badge>
                    <h3 className="mt-2 font-bold text-[#0B1F3A]">{s.title}</h3>
                    <p className="text-sm text-slate-500">{s.company} · {s.city}</p>
                  </Link>
                ))}
                {jobRows.map((j) => (
                  <Link key={j.id} href="/emplois" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
                    <Badge tone="amber">Emploi{j.contractType ? ` · ${j.contractType}` : ""}</Badge>
                    <h3 className="mt-2 font-bold text-[#0B1F3A]">{j.title}</h3>
                    <p className="text-sm text-slate-500">{j.company} · {j.city}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
