import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { categories, enrollments, lessons, modules, programs, quizzes, users } from "@/db/schema";
import { and, asc, count, eq, inArray } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { enrollProgram } from "@/lib/actions/learning";
import { Avatar, Badge, LEVEL_LABEL, ProgressBar } from "@/components/ui";
import {
  BookOpen, CheckCircle2, ChevronRight, Clock, FileText, Lock, PlayCircle,
  Target, UserRound, Users, Video, ListChecks, GraduationCap,
} from "lucide-react";

export default async function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [program] = await db.select().from(programs).where(eq(programs.slug, slug)).limit(1);
  if (!program) notFound();

  const [trainer] = program.trainerId ? await db.select().from(users).where(eq(users.id, program.trainerId)).limit(1) : [];
  const [cat] = program.categoryId ? await db.select().from(categories).where(eq(categories.id, program.categoryId)).limit(1) : [];
  const modRows = await db.select().from(modules).where(eq(modules.programId, program.id)).orderBy(asc(modules.position));
  const lessonRows = modRows.length
    ? await db.select().from(lessons).where(inArray(lessons.moduleId, modRows.map((m) => m.id))).orderBy(asc(lessons.position))
    : [];
  const quiz = await db.select().from(quizzes).where(eq(quizzes.programId, program.id)).limit(1);
  const [enrCount] = await db.select({ value: count() }).from(enrollments).where(eq(enrollments.programId, program.id));

  const user = await getSessionUser();
  const [myEnrollment] = user
    ? await db.select().from(enrollments).where(and(eq(enrollments.userId, user.id), eq(enrollments.programId, program.id))).limit(1)
    : [];

  const totalLessons = lessonRows.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
        <Link href="/" className="hover:text-blue-600">Accueil</Link><ChevronRight className="h-4 w-4" />
        <Link href="/formations" className="hover:text-blue-600">Formations</Link><ChevronRight className="h-4 w-4" />
        <span className="truncate font-semibold text-[#0B1F3A]">{program.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-3xl bg-[#0B1F3A] shadow-sm ring-1 ring-slate-200/70">
            {program.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={program.imageUrl} alt={program.title} className="h-72 w-full object-cover" />
            )}
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap gap-2">
                {cat && <Badge tone="blue">{cat.name}</Badge>}
                <Badge tone="green">{program.isFree ? "Formation gratuite" : `${Number(program.price).toLocaleString("fr-FR")} MAD`}</Badge>
                <Badge tone="gray">{LEVEL_LABEL[program.level] ?? program.level}</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl">{program.title}</h1>
              <p className="mt-3 max-w-2xl leading-relaxed text-slate-300">{program.description}</p>
              <div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-300">
                <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-blue-400" /> {program.durationHours} heures</span>
                <span className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-blue-400" /> {totalLessons} leçons</span>
                <span className="flex items-center gap-2"><Users className="h-4 w-4 text-blue-400" /> {Number(enrCount?.value ?? 0)} inscrits</span>
                {quiz[0] && <span className="flex items-center gap-2"><ListChecks className="h-4 w-4 text-blue-400" /> Quiz de validation</span>}
              </div>
              {trainer && (
                <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                  <Avatar name={trainer.fullName} size="h-11 w-11" />
                  <div>
                    <p className="font-bold text-white">{trainer.fullName}</p>
                    <p className="text-sm text-slate-400">Formateur · {trainer.specialty ?? "NEXORA"}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {program.objectives && (
            <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0B1F3A]"><Target className="h-5 w-5 text-blue-600" /> Objectifs d'apprentissage</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {program.objectives.split("•").map((o) => o.trim()).filter(Boolean).map((o) => (
                  <li key={o} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {o}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 sm:p-8">
            <h2 className="text-xl font-extrabold text-[#0B1F3A]">Programme détaillé</h2>
            <p className="mt-1 text-sm text-slate-500">{modRows.length} module(s) · {totalLessons} leçon(s)</p>
            <div className="mt-5 space-y-3">
              {modRows.map((m, i) => (
                <div key={m.id} className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
                  <div className="flex items-center gap-3 bg-[#F5F7FB] px-4 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] text-xs font-bold text-white">{i + 1}</span>
                    <h3 className="font-bold text-[#0B1F3A]">{m.title}</h3>
                  </div>
                  <ul className="divide-y divide-slate-100">
                    {lessonRows.filter((l) => l.moduleId === m.id).map((l) => (
                      <li key={l.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                        {l.type === "video" ? <Video className="h-4 w-4 shrink-0 text-blue-600" /> : l.type === "exercice" ? <ListChecks className="h-4 w-4 shrink-0 text-amber-500" /> : <FileText className="h-4 w-4 shrink-0 text-slate-500" />}
                        <span className="flex-1 font-medium text-slate-800">{l.title}</span>
                        <span className="text-xs text-slate-400">{l.durationMin} min</span>
                        {l.freePreview ? <Badge tone="green">Aperçu gratuit</Badge> : <Lock className="h-3.5 w-3.5 text-slate-400" />}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
            <p className="text-sm font-semibold text-slate-500">Tarif</p>
            <p className="mt-1 text-3xl font-extrabold text-[#0B1F3A]">{program.isFree ? "Gratuite" : `${Number(program.price).toLocaleString("fr-FR")} MAD`}</p>
            <p className="mt-1 text-xs text-slate-500">{program.isFree ? "Accès complet sans aucun paiement." : "Accès complet à vie. Paiement en ligne à configurer."}</p>

            {myEnrollment ? (
              <div className="mt-5">
                <div className="flex items-center justify-between text-sm font-semibold"><span>Ma progression</span><span className="text-blue-600">{myEnrollment.progress}%</span></div>
                <ProgressBar value={myEnrollment.progress} className="mt-2" />
                <Link href={`/mes-formations/${program.slug}`} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700">
                  <PlayCircle className="h-4 w-4" /> Continuer la formation
                </Link>
              </div>
            ) : (
              <form action={async () => { "use server"; await enrollProgram(program.id); }} className="mt-5">
                <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700">
                  <GraduationCap className="h-4 w-4" /> S'inscrire à cette formation
                </button>
              </form>
            )}

            {!user && <p className="mt-3 text-center text-xs text-slate-500">Connectez-vous pour vous inscrire et suivre votre progression.</p>}

            <ul className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-blue-600" /> Durée : {program.durationHours} heures</li>
              <li className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-blue-600" /> {totalLessons} leçons vidéo et exercices</li>
              <li className="flex items-center gap-2"><UserRound className="h-4 w-4 text-blue-600" /> Niveau : {LEVEL_LABEL[program.level] ?? program.level}</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-blue-600" /> Certificat de réussite inclus</li>
              {quiz[0] && <li className="flex items-center gap-2"><ListChecks className="h-4 w-4 text-blue-600" /> Quiz de validation</li>}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
