import Link from "next/link";
import { db } from "@/db";
import { resources, users } from "@/db/schema";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { Avatar, Badge, EmptyState, SectionHeading } from "@/components/ui";
import ResourceUploadForm from "@/components/ResourceUploadForm";
import { Download, ExternalLink, FileText, FolderOpen, Search, UserRound } from "lucide-react";

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categorie?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const cat = (params.categorie ?? "").trim();
  const user = await getSessionUser();

  const conditions = [];
  if (q) conditions.push(or(ilike(resources.title, `%${q}%`), ilike(resources.description ?? "", `%${q}%`))!);
  if (cat) conditions.push(eq(resources.category, cat));
  const rows = await db.select().from(resources).where(and(...conditions)).orderBy(desc(resources.createdAt));

  const authors = await Promise.all(rows.map(async (r) => {
    const [a] = await db.select().from(users).where(eq(users.id, r.authorId)).limit(1);
    return a;
  }));
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean))] as string[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Bibliothèque"
        title="Ressources pédagogiques"
        text="Résumés, exercices corrigés, supports de cours et documents partagés par les apprenants et formateurs."
        action={user ? <ResourceUploadForm /> : <Link href="/login" className="rounded-full bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white">Se connecter pour partager</Link>}
      />

      <form action="/ressources" className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Rechercher</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q} placeholder="Titre, mot-clé…" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Catégorie</label>
          <select name="categorie" defaultValue={cat} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            <option value="">Toutes les catégories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">Rechercher</button>
      </form>

      <p className="mt-5 text-sm font-semibold text-slate-500">{rows.length} ressource(s) trouvée(s)</p>

      {rows.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={<FolderOpen className="h-7 w-7" />} title="Aucune ressource trouvée" text="Essayez d'autres mots-clés ou soyez le premier à partager une ressource." />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r, i) => (
            <article key={r.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><FileText className="h-5 w-5" /></span>
                <div className="flex gap-1.5">
                  {r.category && <Badge tone="blue">{r.category}</Badge>}
                  {r.specialty && <Badge tone="gray">{r.specialty}</Badge>}
                </div>
              </div>
              <h3 className="mt-4 font-bold leading-snug text-[#0B1F3A]">{r.title}</h3>
              <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">{r.description}</p>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                {authors[i] && <Avatar name={authors[i].fullName} size="h-6 w-6 text-[10px]" />}
                <span className="flex items-center gap-1"><UserRound className="h-3.5 w-3.5" /> {authors[i]?.fullName ?? "NEXORA"}</span>
                <span>· {new Date(r.createdAt).toLocaleDateString("fr-FR")}</span>
              </div>
              {r.fileName && <p className="mt-2 truncate text-xs text-slate-400">{r.fileName}{r.fileSize ? ` · ${Math.max(1, Math.round(r.fileSize / 1024))} Ko` : ""}</p>}
              <div className="mt-4 flex gap-2">
                {r.fileData ? (
                  <a href={`/api/telecharger?resource=${r.id}`} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">
                    <Download className="h-4 w-4" /> Télécharger
                  </a>
                ) : r.externalUrl ? (
                  <a href={r.externalUrl} target="_blank" rel="noreferrer" className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">
                    <ExternalLink className="h-4 w-4" /> Ouvrir
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
