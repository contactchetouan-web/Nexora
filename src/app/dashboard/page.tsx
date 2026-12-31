import Link from "next/link";
import { db } from "@/db";
import {
  announcements, categories, enrollments, groupMembers,
  notifications, onlineClasses, posts, programs, resources, studyGroups, users,
} from "@/db/schema";
import { and, count, desc, eq, gt } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { Avatar, Badge, EmptyState, LEVEL_LABEL, ProgramCard, ProgressBar } from "@/components/ui";
import {
  BookOpen, Bell, Briefcase, FolderOpen, GraduationCap, Megaphone, PlayCircle,
  Trophy, Users, Video, Clock, ArrowRight, Search,
} from "lucide-react";

export default async function DashboardPage() {
  const user = await requireUser();

  const [myEnrollments, recommended, upcoming, recentPosts, recentResources, anns, unread, myGroups] = await Promise.all([
    db.select().from(enrollments).where(eq(enrollments.userId, user.id)).orderBy(desc(enrollments.enrolledAt)),
    db.select().from(programs).where(eq(programs.status, "publique")).orderBy(desc(programs.createdAt)).limit(3),
    db.select().from(onlineClasses).where(gt(onlineClasses.startsAt, new Date())).orderBy(onlineClasses.startsAt).limit(3),
    db.select().from(posts).orderBy(desc(posts.createdAt)).limit(3),
    db.select().from(resources).orderBy(desc(resources.createdAt)).limit(3),
    db.select().from(announcements).orderBy(desc(announcements.createdAt)).limit(3),
    db.select({ value: count() }).from(notifications).where(
      and(eq(notifications.userId, user.id), eq(notifications.read, false))
    ),
    db.select().from(groupMembers).where(eq(groupMembers.userId, user.id)),
  ]);

  const myPrograms = await Promise.all(
    myEnrollments.map(async (e) => {
      const [p] = await db.select().from(programs).where(eq(programs.id, e.programId)).limit(1);
      const [cat] = p?.categoryId ? await db.select().from(categories).where(eq(categories.id, p.categoryId)).limit(1) : [];
      return p ? { ...p, progress: e.progress, categoryName: cat?.name ?? null, status: e.status } : null;
    })
  ).then((r) => r.filter(Boolean) as NonNullable<(typeof r)[number]>[]);

  const recommendedCards = await Promise.all(
    recommended.map(async (p) => {
      const [trainer] = p.trainerId ? await db.select().from(users).where(eq(users.id, p.trainerId)).limit(1) : [];
      const [cat] = p.categoryId ? await db.select().from(categories).where(eq(categories.id, p.categoryId)).limit(1) : [];
      const [enr] = await db.select({ value: count() }).from(enrollments).where(eq(enrollments.programId, p.id));
      const enrolled = myEnrollments.find((e) => e.programId === p.id);
      return { ...p, categoryName: cat?.name ?? null, trainerName: trainer?.fullName ?? null, enrollmentCount: Number(enr?.value ?? 0), progress: enrolled?.progress ?? null };
    })
  );

  const postAuthors = await Promise.all(recentPosts.map(async (p) => {
    const [a] = await db.select().from(users).where(eq(users.id, p.userId)).limit(1);
    return a;
  }));

  const resourceAuthors = await Promise.all(recentResources.map(async (r) => {
    const [a] = await db.select().from(users).where(eq(users.id, r.authorId)).limit(1);
    return a;
  }));

  const myGroupData = await Promise.all(
    myGroups.map(async (m) => {
      const [g] = await db.select().from(studyGroups).where(eq(studyGroups.id, m.groupId)).limit(1);
      const [members] = await db.select({ value: count() }).from(groupMembers).where(eq(groupMembers.groupId, m.groupId));
      return g ? { ...g, memberCount: Number(members?.value ?? 0) } : null;
    })
  ).then((r) => r.filter(Boolean) as NonNullable<(typeof r)[number]>[]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
  const overallProgress = myEnrollments.length
    ? Math.round(myEnrollments.reduce((s, e) => s + e.progress, 0) / myEnrollments.length)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Accueil personnalisé */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0B1F3A] px-6 py-8 text-white sm:px-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar name={user.fullName} size="h-16 w-16 text-xl" />
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold sm:text-3xl">{greeting}, {user.fullName.split(" ")[0]} !</h1>
            <p className="mt-1 text-slate-300">Ravi de vous revoir. {user.specialty ? `Spécialité : ${user.specialty}. ` : ""}Continuez sur votre lancée !</p>
          </div>
          <div className="flex gap-3">
            <Link href="/notifications" className="relative flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 transition hover:bg-white/20">
              <Bell className="h-4 w-4" /> Notifications
              {Number(unread[0]?.value ?? 0) > 0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[11px] font-bold">{unread[0].value}</span>}
            </Link>
            <Link href="/formations" className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-bold transition hover:bg-blue-500">
              <BookOpen className="h-4 w-4" /> Découvrir
            </Link>
          </div>
        </div>
        <div className="relative mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15"><p className="text-xs text-slate-300">Formations en cours</p><p className="text-xl font-extrabold">{myEnrollments.length}</p></div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15"><p className="text-xs text-slate-300">Progression globale</p><p className="text-xl font-extrabold">{overallProgress}%</p><ProgressBar value={overallProgress} className="mt-2 bg-white/20" /></div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15"><p className="text-xs text-slate-300">Groupes d'études</p><p className="text-xl font-extrabold">{myGroups.length}</p></div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          {/* Mes formations */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#0B1F3A]">Mes formations</h2>
              <Link href="/mes-formations" className="text-sm font-bold text-blue-600 hover:underline">Tout voir</Link>
            </div>
            {myPrograms.length === 0 ? (
              <EmptyState icon={<GraduationCap className="h-7 w-7" />} title="Aucune formation en cours" text="Inscrivez-vous à une formation pour commencer votre parcours d'apprentissage." action={<Link href="/formations" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">Explorer le catalogue</Link>} />
            ) : (
              <div className="space-y-4">
                {myPrograms.slice(0, 3).map((p) => (
                  <Link key={p.id} href={`/mes-formations/${p.slug}`} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md">
                    {p.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.imageUrl} alt={p.title} className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><BookOpen className="h-6 w-6" /></span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-[#0B1F3A]">{p.title}</p>
                      <p className="text-xs text-slate-500">{p.categoryName} · {LEVEL_LABEL[p.level]} · {p.durationHours} h</p>
                      <div className="mt-2 flex items-center gap-2"><ProgressBar value={p.progress} className="flex-1" /><span className="text-xs font-bold text-blue-600">{p.progress}%</span></div>
                    </div>
                    <PlayCircle className="h-6 w-6 shrink-0 text-blue-600" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Formations recommandées */}
          <section>
            <h2 className="mb-4 text-xl font-extrabold text-[#0B1F3A]">Recommandées pour vous</h2>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {recommendedCards.map((p) => <ProgramCard key={p.id} program={p} />)}
            </div>
          </section>

          {/* Derniers posts */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#0B1F3A]">Activité de la communauté</h2>
              <Link href="/communaute" className="text-sm font-bold text-blue-600 hover:underline">Voir le forum</Link>
            </div>
            <div className="space-y-4">
              {recentPosts.map((p, i) => (
                <article key={p.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
                  <div className="flex items-center gap-3">
                    {postAuthors[i] && <Avatar name={postAuthors[i].fullName} size="h-9 w-9 text-xs" />}
                    <div>
                      <p className="text-sm font-bold text-[#0B1F3A]">{postAuthors[i]?.fullName}</p>
                      <p className="text-xs text-slate-400">{new Date(p.createdAt).toLocaleString("fr-FR")}{p.specialty ? ` · ${p.specialty}` : ""}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{p.content}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Ressources récentes */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#0B1F3A]">Ressources récentes</h2>
              <Link href="/ressources" className="text-sm font-bold text-blue-600 hover:underline">Bibliothèque</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {recentResources.map((r, i) => (
                <div key={r.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><FolderOpen className="h-5 w-5" /></span>
                  <h3 className="mt-3 line-clamp-2 font-bold text-[#0B1F3A]">{r.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{resourceAuthors[i]?.fullName ?? "NEXORA"} · {r.category}</p>
                  {r.fileData ? (
                    <a href={`/api/telecharger?resource=${r.id}`} className="mt-3 inline-block text-xs font-bold text-blue-600 hover:underline">Télécharger</a>
                  ) : r.externalUrl ? (
                    <a href={r.externalUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-bold text-blue-600 hover:underline">Ouvrir la ressource</a>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Colonne latérale */}
        <aside className="space-y-8">
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="flex items-center gap-2 font-extrabold text-[#0B1F3A]"><Video className="h-5 w-5 text-blue-600" /> Classes à venir</h3>
            <div className="mt-4 space-y-4">
              {upcoming.length === 0 && <p className="text-sm text-slate-500">Aucune classe planifiée pour le moment.</p>}
              {upcoming.map((c) => (
                <div key={c.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                  <p className="font-semibold text-slate-800">{c.title}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><Clock className="h-3.5 w-3.5" /> {new Date(c.startsAt).toLocaleString("fr-FR")} · {c.durationMin} min</p>
                  <Link href="/classes" className="mt-2 inline-block text-xs font-bold text-blue-600 hover:underline">S'inscrire</Link>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="flex items-center gap-2 font-extrabold text-[#0B1F3A]"><Users className="h-5 w-5 text-blue-600" /> Mes groupes d'études</h3>
            <div className="mt-4 space-y-3">
              {myGroupData.length === 0 ? (
                <div>
                  <p className="text-sm text-slate-500">Vous n'êtes dans aucun groupe.</p>
                  <Link href="/groupes" className="mt-2 inline-block text-sm font-bold text-blue-600 hover:underline">Rejoindre un groupe</Link>
                </div>
              ) : myGroupData.map((g) => (
                <Link key={g.id} href={`/groupes/${g.id}`} className="block rounded-xl bg-[#F5F7FB] px-3 py-2.5 ring-1 ring-slate-200/70 transition hover:ring-blue-300">
                  <p className="text-sm font-bold text-[#0B1F3A]">{g.name}</p>
                  <p className="text-xs text-slate-500">{g.specialty ?? "Général"} · {g.memberCount} membres</p>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="flex items-center gap-2 font-extrabold text-[#0B1F3A]"><Megaphone className="h-5 w-5 text-blue-600" /> Annonces</h3>
            <div className="mt-4 space-y-4">
              {anns.map((a) => (
                <div key={a.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                  {a.pinned && <Badge tone="amber">Épinglée</Badge>}
                  <p className="mt-1 font-semibold text-slate-800">{a.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{a.content}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-[#0B1F3A] p-5 text-white">
            <h3 className="flex items-center gap-2 font-extrabold"><Briefcase className="h-5 w-5 text-blue-400" /> Opportunités</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">Découvrez les stages et emplois publiés par les entreprises partenaires.</p>
            <Link href="/emplois" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-sm font-bold transition hover:bg-blue-500">Voir les offres <ArrowRight className="h-4 w-4" /></Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
