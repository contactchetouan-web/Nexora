import Link from "next/link";
import { db } from "@/db";
import { categories, enrollments, programs, users } from "@/db/schema";
import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { ProgramCard, SectionHeading, EmptyState } from "@/components/ui";
import { BookOpen, Search } from "lucide-react";

export default async function FormationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categorie?: string; niveau?: string; prix?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const catSlug = params.categorie ?? "";
  const niveau = params.niveau ?? "";
  const prix = params.prix ?? "";

  const cats = await db.select().from(categories);
  const catBySlug = cats.find((c) => c.slug === catSlug);

  const conditions = [eq(programs.status, "publique")];
  if (q) conditions.push(or(ilike(programs.title, `%${q}%`), ilike(programs.description, `%${q}%`))!);
  if (catBySlug) conditions.push(eq(programs.categoryId, catBySlug.id));
  if (niveau) conditions.push(eq(programs.level, niveau as "debutant" | "intermediaire" | "avance"));
  if (prix === "gratuite") conditions.push(eq(programs.isFree, true));
  if (prix === "payante") conditions.push(eq(programs.isFree, false));

  const rows = await db.select().from(programs).where(and(...conditions)).orderBy(desc(programs.createdAt));
  const user = await getSessionUser();
  const myEnrollments = user
    ? await db.select().from(enrollments).where(eq(enrollments.userId, user.id))
    : [];
  const progressByProgram = new Map(myEnrollments.map((e) => [e.programId, e.progress]));

  const cards = await Promise.all(
    rows.map(async (p) => {
      const [trainer] = p.trainerId ? await db.select().from(users).where(eq(users.id, p.trainerId)).limit(1) : [];
      const [cat] = p.categoryId ? await db.select().from(categories).where(eq(categories.id, p.categoryId)).limit(1) : [];
      const [enr] = await db.select({ value: count() }).from(enrollments).where(eq(enrollments.programId, p.id));
      return {
        ...p,
        categoryName: cat?.name ?? null,
        trainerName: trainer?.fullName ?? null,
        enrollmentCount: Number(enr?.value ?? 0),
        progress: progressByProgram.get(p.id) ?? null,
      };
    })
  );

  const inputCls = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  const link = (patch: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const base = { q: q || undefined, categorie: catSlug || undefined, niveau: niveau || undefined, prix: prix || undefined };
    for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/formations?${s}` : "/formations";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Catalogue"
        title="Formations digitales"
        text="Choisissez parmi nos programmes complets, animés par des formateurs expérimentés. Les formations gratuites sont accessibles sans aucun paiement."
      />

      <form action="/formations" className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Rechercher</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q} placeholder="Titre, mot-clé…" className={`${inputCls} pl-9`} />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Catégorie</label>
          <select name="categorie" defaultValue={catSlug} className={inputCls}>
            <option value="">Toutes les catégories</option>
            {cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Niveau</label>
          <select name="niveau" defaultValue={niveau} className={inputCls}>
            <option value="">Tous les niveaux</option>
            <option value="debutant">Débutant</option>
            <option value="intermediaire">Intermédiaire</option>
            <option value="avance">Avancé</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Prix</label>
          <select name="prix" defaultValue={prix} className={inputCls}>
            <option value="">Tous les prix</option>
            <option value="gratuite">Gratuites</option>
            <option value="payante">Payantes</option>
          </select>
        </div>
        <button className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">Filtrer</button>
      </form>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-500">{cards.length} formation(s) trouvée(s)</span>
        <span className="text-slate-300">·</span>
        <Link href={link({ categorie: undefined })} className={catSlug ? "text-sm font-semibold text-blue-600" : "text-sm font-semibold text-slate-400"}>Toutes les catégories</Link>
        {cats.map((c) => (
          <Link key={c.id} href={link({ categorie: c.slug })} className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${catSlug === c.slug ? "bg-blue-600 text-white ring-blue-600" : "bg-white text-slate-600 ring-slate-200 hover:ring-blue-400"}`}>
            {c.name}
          </Link>
        ))}
      </div>

      {cards.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={<BookOpen className="h-7 w-7" />} title="Aucune formation trouvée" text="Essayez d'autres mots-clés ou réinitialisez les filtres." action={<Link href="/formations" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">Réinitialiser les filtres</Link>} />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((p) => <ProgramCard key={p.id} program={p} />)}
        </div>
      )}
    </div>
  );
}
