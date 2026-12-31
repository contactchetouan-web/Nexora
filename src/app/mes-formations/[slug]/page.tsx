import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import {
  certificates, enrollments, lessonProgress, lessons, modules, programs,
  quizAttempts, quizQuestions, quizzes, users,
} from "@/db/schema";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { completeLessonAction } from "@/lib/actions/learning";
import { Avatar, Badge, LEVEL_LABEL, ProgressBar } from "@/components/ui";
import QuizForm from "@/components/QuizForm";
import {
  Award, BookOpen, CheckCircle2, ChevronLeft, Clock, FileText, ListChecks,
  Lock, PlayCircle, Video,
} from "lucide-react";

export default async function LessonPlayerPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lecon?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const user = await requireUser();

  const [program] = await db.select().from(programs).where(eq(programs.slug, slug)).limit(1);
  if (!program) notFound();
  const [enrollment] = await db.select().from(enrollments).where(
    and(eq(enrollments.userId, user.id), eq(enrollments.programId, program.id))
  ).limit(1);
  if (!enrollment) redirect(`/formations/${slug}`);

  const modRows = await db.select().from(modules).where(eq(modules.programId, program.id)).orderBy(asc(modules.position));
  const lessonRows = modRows.length
    ? await db.select().from(lessons).where(inArray(lessons.moduleId, modRows.map((m) => m.id))).orderBy(asc(lessons.position))
    : [];
  const doneRows = await db.select().from(lessonProgress).where(eq(lessonProgress.enrollmentId, enrollment.id));
  const doneSet = new Set(doneRows.map((d) => d.lessonId));

  const selected = lessonRows.find((l) => l.id === sp.lecon) ?? lessonRows[0];
  const [trainer] = program.trainerId ? await db.select().from(users).where(eq(users.id, program.trainerId)).limit(1) : [];
  const [cert] = await db.select().from(certificates).where(and(eq(certificates.userId, user.id), eq(certificates.programId, program.id))).limit(1);
  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.programId, program.id)).limit(1);
  const quizData = quiz
    ? {
        questions: await db.select().from(quizQuestions).where(eq(quizQuestions.quizId, quiz.id)).orderBy(asc(quizQuestions.position)),
        attempts: await db.select().from(quizAttempts).where(and(eq(quizAttempts.userId, user.id), eq(quizAttempts.quizId, quiz.id))).orderBy(desc(quizAttempts.createdAt)).limit(1),
      }
    : null;

  const nextLesson = selected ? lessonRows[lessonRows.findIndex((l) => l.id === selected.id) + 1] : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/mes-formations" className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-blue-600">
        <ChevronLeft className="h-4 w-4" /> Mes formations
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
        <div>
          <h1 className="text-xl font-extrabold text-[#0B1F3A] sm:text-2xl">{program.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{LEVEL_LABEL[program.level]} · {program.durationHours} h · {lessonRows.length} leçons</p>
        </div>
        <div className="w-full max-w-xs">
          <div className="flex items-center justify-between text-sm font-semibold"><span>Progression</span><span className="text-blue-600">{enrollment.progress}%</span></div>
          <ProgressBar value={enrollment.progress} className="mt-2" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {selected ? (
            <article className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                {selected.type === "video" ? <Badge tone="blue">Vidéo</Badge> : selected.type === "exercice" ? <Badge tone="amber">Exercice</Badge> : <Badge tone="gray">Document</Badge>}
                <span className="flex items-center gap-1 text-xs text-slate-500"><Clock className="h-3.5 w-3.5" /> {selected.durationMin} min</span>
                {doneSet.has(selected.id) && <Badge tone="green">Leçon terminée</Badge>}
              </div>
              <h2 className="mt-3 text-2xl font-extrabold text-[#0B1F3A]">{selected.title}</h2>
              {trainer && (
                <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                  <Avatar name={trainer.fullName} size="h-7 w-7 text-[11px]" /> Par {trainer.fullName}
                </div>
              )}

              {selected.type === "video" && selected.videoUrl ? (
                <div className="mt-5 aspect-video overflow-hidden rounded-2xl bg-black">
                  <iframe src={selected.videoUrl} title={selected.title} className="h-full w-full" allowFullScreen />
                </div>
              ) : (
                <div className="mt-5 rounded-2xl bg-[#F5F7FB] p-5 leading-relaxed text-slate-700 ring-1 ring-slate-200/70">
                  {selected.content ?? "Contenu de la leçon. Regardez les ressources associées et validez la leçon ci-dessous quand vous êtes prêt(e)."}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {!doneSet.has(selected.id) && (
                  <form action={completeLessonAction}>
                    <input type="hidden" name="lessonId" value={selected.id} />
                    <input type="hidden" name="programSlug" value={program.slug} />
                    <button className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700">
                      <CheckCircle2 className="h-4 w-4" /> Marquer comme terminée
                    </button>
                  </form>
                )}
                {nextLesson && (
                  <Link href={`/mes-formations/${program.slug}?lecon=${nextLesson.id}`} className="rounded-full bg-[#0B1F3A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#122c52]">
                    Leçon suivante →
                  </Link>
                )}
              </div>
            </article>
          ) : (
            <p className="rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200">Aucune leçon dans cette formation pour le moment.</p>
          )}

          {quiz && quizData && (
            <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0B1F3A]"><ListChecks className="h-5 w-5 text-blue-600" /> {quiz.title}</h2>
              <p className="mt-1 text-sm text-slate-500">Seuil de réussite : 60 %. Vos tentatives sont enregistrées.</p>
              <div className="mt-5">
                <QuizForm
                  quizId={quiz.id}
                  programSlug={program.slug}
                  questions={quizData.questions.map((q) => ({ id: q.id, question: q.question, options: (q.options as string[]) ?? [] }))}
                  previousAttempts={quizData.attempts}
                />
              </div>
            </section>
          )}

          {enrollment.progress >= 100 && (
            <section className="mt-6 rounded-3xl bg-gradient-to-br from-[#0B1F3A] to-blue-700 p-6 text-white shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-extrabold"><Award className="h-5 w-5 text-amber-400" /> Formation terminée</h2>
              <p className="mt-2 text-sm text-slate-200">Vous avez terminé toutes les leçons. {cert ? "Votre certificat est disponible ci-dessous." : "Votre certificat sera généré automatiquement."}</p>
              {cert && (
                <div className="mt-4">
                  <p className="font-mono text-sm text-blue-300">{cert.code}</p>
                  <Link href={`/certificat/${cert.id}`} target="_blank" className="mt-3 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0B1F3A]">Afficher mon certificat</Link>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 lg:max-h-[calc(100vh-160px)] lg:overflow-y-auto">
          <h2 className="flex items-center gap-2 font-extrabold text-[#0B1F3A]"><BookOpen className="h-5 w-5 text-blue-600" /> Sommaire</h2>
          <div className="mt-4 space-y-5">
            {modRows.map((m) => (
              <div key={m.id}>
                <h3 className="text-sm font-bold text-slate-700">{m.title}</h3>
                <ul className="mt-2 space-y-1">
                  {lessonRows.filter((l) => l.moduleId === m.id).map((l) => {
                    const done = doneSet.has(l.id);
                    const active = selected?.id === l.id;
                    return (
                      <li key={l.id}>
                        <Link
                          href={`/mes-formations/${program.slug}?lecon=${l.id}`}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${active ? "bg-blue-50 font-semibold text-blue-800 ring-1 ring-blue-200" : "text-slate-700 hover:bg-slate-50"}`}
                        >
                          {done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> : l.type === "video" ? <Video className="h-4 w-4 shrink-0 text-blue-500" /> : l.type === "exercice" ? <ListChecks className="h-4 w-4 shrink-0 text-amber-500" /> : <FileText className="h-4 w-4 shrink-0 text-slate-400" />}
                          <span className="flex-1 truncate">{l.title}</span>
                          <span className="text-xs text-slate-400">{l.durationMin} min</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500 ring-1 ring-slate-200/70">
            <Lock className="h-3.5 w-3.5" /> La progression est enregistrée automatiquement.
          </div>
        </aside>
      </div>
    </div>
  );
}
