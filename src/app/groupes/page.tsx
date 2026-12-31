import Link from "next/link";
import { db } from "@/db";
import { groupMembers, studyGroups, users } from "@/db/schema";
import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { Badge, EmptyState, LEVEL_LABEL, SectionHeading } from "@/components/ui";
import { joinGroupAction } from "@/lib/actions/community";
import { Users, UserPlus, CheckCircle2, Search, Plus, GraduationCap } from "lucide-react";

export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; specialite?: string; niveau?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const spec = (params.specialite ?? "").trim();
  const niveau = (params.niveau ?? "").trim();
  const user = await getSessionUser();

  const conditions = [];
  if (q) conditions.push(or(ilike(studyGroups.name, `%${q}%`), ilike(studyGroups.description ?? "", `%${q}%`))!);
  if (spec) conditions.push(ilike(studyGroups.specialty ?? "", `%${spec}%`));
  if (niveau) conditions.push(eq(studyGroups.level, niveau as "debutant" | "intermediaire" | "avance"));
  const groups = await db.select().from(studyGroups).where(and(...conditions)).orderBy(desc(studyGroups.createdAt));

  const myMemberships = user ? await db.select().from(groupMembers).where(eq(groupMembers.userId, user.id)) : [];
  const myGroupIds = new Set(myMemberships.map((m) => m.groupId));

  const groupData = await Promise.all(
    groups.map(async (g) => {
      const [creator] = await db.select().from(users).where(eq(users.id, g.creatorId)).limit(1);
      const [members] = await db.select({ value: count() }).from(groupMembers).where(eq(groupMembers.groupId, g.id));
      return { ...g, creatorName: creator?.fullName ?? "NEXORA", memberCount: Number(members?.value ?? 0) };
    })
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Communauté"
        title="Groupes d'études"
        text="Apprenez ensemble : rejoignez un groupe par spécialité et niveau, ou créez le vôtre."
        action={user ? (
          <Link href="/groupes/nouveau" className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">
            <Plus className="h-4 w-4" /> Créer un groupe
          </Link>
        ) : (
          <Link href="/login" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">Se connecter</Link>
        )}
      />

      <form action="/groupes" className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Rechercher</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q} placeholder="Nom du groupe…" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
        </div>
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Spécialité</label>
          <input name="specialite" defaultValue={spec} placeholder="Développement, Data…" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Niveau</label>
          <select name="niveau" defaultValue={niveau} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            <option value="">Tous les niveaux</option>
            <option value="debutant">Débutant</option>
            <option value="intermediaire">Intermédiaire</option>
            <option value="avance">Avancé</option>
          </select>
        </div>
        <button className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">Filtrer</button>
      </form>

      {groupData.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={<Users className="h-7 w-7" />} title="Aucun groupe trouvé" text="Aucun groupe ne correspond à vos critères. Créez le premier !" />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {groupData.map((g) => {
            const joined = myGroupIds.has(g.id);
            return (
              <article key={g.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <Badge tone="blue">{LEVEL_LABEL[g.level]}</Badge>
                  <span className="flex items-center gap-1 text-xs font-semibold text-slate-500"><Users className="h-3.5 w-3.5" /> {g.memberCount} membres</span>
                </div>
                <h3 className="mt-3 font-bold text-[#0B1F3A]">{g.name}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">{g.description}</p>
                <p className="mt-3 text-xs text-slate-500">Créé par {g.creatorName}{g.specialty ? ` · ${g.specialty}` : ""}</p>
                <div className="mt-4 flex gap-2">
                  <Link href={`/groupes/${g.id}`} className="flex-1 rounded-xl bg-[#0B1F3A] py-2.5 text-center text-sm font-bold text-white transition hover:bg-[#122c52]">Voir le groupe</Link>
                  {user && !joined && (
                    <form action={async () => { "use server"; await joinGroupAction(g.id); }} className="flex-1">
                      <button className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">
                        <UserPlus className="h-4 w-4" /> Rejoindre
                      </button>
                    </form>
                  )}
                  {joined && (
                    <span className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 py-2.5 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-4 w-4" /> Membre
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
