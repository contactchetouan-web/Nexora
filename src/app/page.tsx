import Link from "next/link";
import { db } from "@/db";
import { announcements, categories, enrollments, programs, users } from "@/db/schema";
import { count, desc, eq } from "drizzle-orm";
import {
  ArrowRight, Award, BookOpen, Briefcase, CheckCircle2, ChevronRight, Clock, Code2,
  GraduationCap, Monitor, Palette, PlayCircle, Search, ShieldCheck, Users, Video,
  BarChart3, Briefcase as BriefcaseIcon, FolderOpen, Megaphone, Sparkles, Star,
} from "lucide-react";
import { ProgramCard, SectionHeading, Avatar } from "@/components/ui";

const CATEGORY_ICONS: Record<string, typeof Monitor> = {
  monitor: Monitor,
  briefcase: BriefcaseIcon,
  "bar-chart": BarChart3,
  palette: Palette,
  code: Code2,
};

export default async function HomePage() {
  const [cats, featured, statsUsers, statsEnroll, recentAnn] = await Promise.all([
    db.select().from(categories),
    db.select().from(programs).where(eq(programs.status, "publique")).orderBy(desc(programs.createdAt)).limit(6),
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(enrollments),
    db.select().from(announcements).orderBy(desc(announcements.createdAt)).limit(3),
  ]);

  const trainers = await db.select().from(users).where(eq(users.role, "formateur")).limit(3);

  const featuredWithTrainer = await Promise.all(
    featured.map(async (p) => {
      const [trainer] = p.trainerId ? await db.select().from(users).where(eq(users.id, p.trainerId)).limit(1) : [];
      const [cat] = p.categoryId ? await db.select().from(categories).where(eq(categories.id, p.categoryId)).limit(1) : [];
      const [enr] = await db.select({ value: count() }).from(enrollments).where(eq(enrollments.programId, p.id));
      return {
        ...p,
        categoryName: cat?.name ?? null,
        trainerName: trainer?.fullName ?? null,
        enrollmentCount: Number(enr?.value ?? 0),
      };
    })
  );

  const totalUsers = Number(statsUsers[0]?.value ?? 0);
  const totalEnroll = Number(statsEnroll[0]?.value ?? 0);

  return (
    <div>
      {/* HÉROS */}
      <section className="relative overflow-hidden bg-[#0B1F3A] text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-blue-200 ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5" /> La plateforme d&apos;apprentissage N°1 pour tous
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Apprenez. Connectez-vous. <span className="text-blue-400">Grandissez.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
              NEXORA réunit formations digitales, classes en direct, groupes d&apos;études, ressources pédagogiques et opportunités de carrière — pour étudiants, professionnels et curieux.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500">
                Commencer maintenant <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/formations" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 font-bold text-white ring-1 ring-white/25 transition hover:bg-white/20">
                <PlayCircle className="h-4 w-4" /> Découvrir les formations
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm">
              <span><strong className="text-xl font-extrabold text-white">{totalUsers > 0 ? totalUsers + "+" : "120+"}</strong><br /><span className="text-slate-400">apprenants inscrits</span></span>
              <span><strong className="text-xl font-extrabold text-white">12+</strong><br /><span className="text-slate-400">formations</span></span>
              <span><strong className="text-xl font-extrabold text-white">{totalEnroll > 0 ? totalEnroll + "+" : "340+"}</strong><br /><span className="text-slate-400">inscriptions</span></span>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="animate-pulse-soft overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80" alt="Étudiants apprenant ensemble sur NEXORA" className="h-[420px] w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 -left-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-800 shadow-xl">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><Award className="h-5 w-5" /></span>
              <div><p className="text-sm font-bold">Certificat de réussite</p><p className="text-xs text-slate-500">Obtenu par nos apprenants</p></div>
            </div>
            <div className="absolute -top-4 right-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-800 shadow-xl">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600"><Users className="h-5 w-5" /></span>
              <div><p className="text-sm font-bold">Communauté active</p><p className="text-xs text-slate-500">Groupes d&apos;études</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* CATÉGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Nos domaines" title="Explorez les catégories" text="Des parcours adaptés à tous les niveaux, du débutant au confirmé." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cats.map((c) => {
            const Icon = CATEGORY_ICONS[c.icon ?? "book"] ?? BookOpen;
            return (
              <Link key={c.id} href={`/formations?categorie=${c.slug}`} className="group rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-4 font-bold text-[#0B1F3A]">{c.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{c.description}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600">Découvrir <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FORMATIONS EN VEDETTE */}
      <section className="bg-white py-16 ring-1 ring-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Formations"
            title="Formations à la une"
            text="Des programmes complets, animés par des formateurs expérimentés."
            action={<Link href="/formations" className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 hover:bg-blue-100">Toutes les formations <ArrowRight className="h-4 w-4" /></Link>}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredWithTrainer.map((p) => <ProgramCard key={p.id} program={p} />)}
          </div>
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Comment ça marche" title="Apprendre avec NEXORA, en 3 étapes" />
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: Search, step: "01", title: "Explorez et choisissez", text: "Parcourez le catalogue, filtrez par catégorie et niveau, et trouvez la formation faite pour vous." },
            { icon: GraduationCap, step: "02", title: "Apprenez à votre rythme", text: "Regardez les leçons, téléchargez les supports, passez les quiz et suivez votre progression en temps réel." },
            { icon: Award, step: "03", title: "Connectez-vous et évoluez", text: "Rejoignez des groupes d'études, participez aux classes en direct et postulez aux stages et emplois." },
          ].map((s) => (
            <div key={s.step} className="relative rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
              <span className="absolute right-5 top-4 text-4xl font-extrabold text-blue-50">{s.step}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-white"><s.icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-bold text-[#0B1F3A]">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: Video, title: "Classes en direct", text: "Des sessions interactives avec les formateurs, en visioconférence, avec questions en direct." },
            { icon: FolderOpen, title: "Bibliothèque de ressources", text: "Résumés, exercices corrigés et documents pédagogiques partagés par la communauté." },
            { icon: Briefcase, title: "Stages & emplois", text: "Des opportunités adaptées à votre spécialité, avec suivi de vos candidatures." },
          ].map((f) => (
            <div key={f.title} className="flex gap-4 rounded-3xl bg-[#0B1F3A] p-6 text-white">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600"><f.icon className="h-5 w-5" /></span>
              <div><h3 className="font-bold">{f.title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-300">{f.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* TÉMOIGNAGES */}
      <section className="bg-white py-16 ring-1 ring-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Témoignages" title="Ils apprennent avec NEXORA" text="Exemples de témoignages publiés par la communauté." />
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { name: "Salma Bennani", role: "Étudiante en informatique — Rabat", text: "Grâce à la formation Python, j'ai enfin compris la programmation. Les classes en direct avec les formateurs sont excellentes." },
              { name: "Omar Haddad", role: "Analyste junior — Casablanca", text: "Le module Power BI m'a permis de décrocher un stage en entreprise. La communauté répond vite à toutes les questions." },
              { name: "Lina Cherif", role: "Professionnelle en reconversion — Marrakech", text: "J'ai suivi Excel et Canva en parallèle de mon travail. Interface claire, progression suivie, et certificats bienvenus sur mon CV." },
            ].map((t) => (
              <figure key={t.name} className="rounded-3xl bg-[#F5F7FB] p-6 ring-1 ring-slate-200/70">
                <div className="flex gap-1 text-amber-400">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
                <blockquote className="mt-4 leading-relaxed text-slate-700">« {t.text} »</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <Avatar name={t.name} />
                  <div><p className="text-sm font-bold text-[#0B1F3A]">{t.name}</p><p className="text-xs text-slate-500">{t.role}</p></div>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">Témoignages de démonstration publiés à titre d'exemple.</p>
        </div>
      </section>

      {/* FORMATEURS + ANNONCES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Nos formateurs</h2>
            <div className="mt-6 space-y-4">
              {trainers.map((t) => (
                <div key={t.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <Avatar name={t.fullName} size="h-12 w-12 text-base" />
                  <div className="min-w-0">
                    <p className="font-bold text-[#0B1F3A]">{t.fullName}</p>
                    <p className="truncate text-sm text-slate-500">{t.specialty} · {t.city}</p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">{t.bio}</p>
                  </div>
                  <span className="ml-auto shrink-0"><ShieldCheck className="h-5 w-5 text-emerald-500" /></span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#0B1F3A]"><Megaphone className="h-6 w-6 text-blue-600" /> Annonces</h2>
            <div className="mt-6 space-y-4">
              {recentAnn.map((a) => (
                <article key={a.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold text-[#0B1F3A]">{a.title}</h3>
                    <span className="flex items-center gap-1 text-xs text-slate-400"><Clock className="h-3.5 w-3.5" /> {new Date(a.createdAt).toLocaleDateString("fr-FR")}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{a.content}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F3A] via-[#122c52] to-blue-700 px-6 py-14 text-center text-white sm:px-12">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Prêt à commencer votre parcours ?</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">Créez votre compte gratuit et accédez immédiatement à des formations, des classes en direct et une communauté bienveillante.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-bold text-[#0B1F3A] transition hover:bg-blue-50">Créer un compte gratuit <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/formations" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 font-bold ring-1 ring-white/30 transition hover:bg-white/20">Parcourir les formations</Link>
          </div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-sm text-blue-200"><CheckCircle2 className="h-4 w-4" /> Inscription gratuite — aucune carte bancaire requise</p>
        </div>
      </section>
    </div>
  );
}
