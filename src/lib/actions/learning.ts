"use server";

import { db } from "@/db";
import {
  certificates, classRegistrations, enrollments, lessons, modules,
  notifications, onlineClasses, programs, quizAttempts, quizzes, quizQuestions,
} from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getSessionUser, notify } from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function requireUserId(): Promise<string> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user.id;
}

export async function enrollProgram(programId: string) {
  const userId = await requireUserId();
  const [program] = await db.select().from(programs).where(eq(programs.id, programId)).limit(1);
  if (!program) return { error: "Formation introuvable." };
  if (program.status !== "publique") return { error: "Cette formation n'est pas disponible." };
  const existing = await db.select().from(enrollments).where(
    and(eq(enrollments.userId, userId), eq(enrollments.programId, programId))
  );
  if (existing.length === 0) {
    await db.insert(enrollments).values({ userId, programId });
    await notify(userId, "Inscription confirmée", `Vous êtes inscrit(e) à « ${program.title} ». Bonne progression !`, `/formations/${program.slug}`);
  }
  revalidatePath(`/formations/${program.slug}`);
  redirect(`/mes-formations/${program.slug}`);
}

export async function completeLessonAction(formData: FormData) {
  const userId = await requireUserId();
  const lessonId = String(formData.get("lessonId") ?? "");
  const programSlug = String(formData.get("programSlug") ?? "");
  if (!lessonId) return;

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) return;
  const [mod] = await db.select().from(modules).where(eq(modules.id, lesson.moduleId)).limit(1);
  if (!mod) return;
  const [enr] = await db.select().from(enrollments).where(
    and(eq(enrollments.userId, userId), eq(enrollments.programId, mod.programId))
  ).limit(1);
  if (!enr) redirect("/login");

  const { lessonProgress } = await import("@/db/schema");
  const existing = await db.select().from(lessonProgress).where(
    and(eq(lessonProgress.enrollmentId, enr.id), eq(lessonProgress.lessonId, lessonId))
  );
  if (existing.length === 0) {
    await db.insert(lessonProgress).values({ enrollmentId: enr.id, lessonId });
    const allLessons = await db
      .select({ id: lessons.id })
      .from(lessons)
      .innerJoin(modules, eq(lessons.moduleId, modules.id))
      .where(eq(modules.programId, mod.programId));
    const done = await db.select().from(lessonProgress).where(eq(lessonProgress.enrollmentId, enr.id));
    const pct = allLessons.length ? Math.round((done.length / allLessons.length) * 100) : 0;
    const [program] = await db.select().from(programs).where(eq(programs.id, mod.programId)).limit(1);
    await db.update(enrollments).set({
      progress: pct,
      status: pct >= 100 ? "terminee" : "en_cours",
      completedAt: pct >= 100 ? new Date() : null,
    }).where(eq(enrollments.id, enr.id));

    if (pct >= 100 && program) {
      const already = await db.select().from(certificates).where(
        and(eq(certificates.userId, userId), eq(certificates.programId, mod.programId))
      );
      if (already.length === 0) {
        const code = `NX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        await db.insert(certificates).values({ userId, programId: mod.programId, code });
        await notify(userId, "Formation terminée !", `Félicitations, vous avez terminé « ${program.title} ». Votre certificat est disponible.`, `/mes-formations/${programSlug || program.slug}`);
      }
    }
  }
  revalidatePath(`/mes-formations/${programSlug}`);
}

export async function submitQuizAction(formData: FormData) {
  const userId = await requireUserId();
  const quizId = String(formData.get("quizId") ?? "");
  const slug = String(formData.get("programSlug") ?? "");
  const answersRaw = String(formData.get("answers") ?? "{}");
  let answers: Record<string, number> = {};
  try { answers = JSON.parse(answersRaw); } catch { answers = {}; }
  if (!quizId) return { error: "Quiz introuvable." };
  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, quizId)).limit(1);
  if (!quiz) return { error: "Quiz introuvable." };
  const questions = await db.select().from(quizQuestions).where(eq(quizQuestions.quizId, quizId));
  if (questions.length === 0) return { error: "Aucune question dans ce quiz." };
  let score = 0;
  for (const q of questions) {
    if (answers[q.id] === q.answer) score += 1;
  }
  const passed = score / questions.length >= 0.6;
  await db.insert(quizAttempts).values({ userId, quizId, score, total: questions.length, passed });
  if (passed) {
    await notify(userId, "Quiz réussi !", `Bravo, vous avez réussi le quiz « ${quiz.title} » (${score}/${questions.length}).`, `/mes-formations/${slug}`);
  }
  revalidatePath(`/mes-formations/${slug}`);
  return { ok: true, score, total: questions.length, passed };
}

export async function registerForClass(classId: string) {
  const userId = await requireUserId();
  const [cls] = await db.select().from(onlineClasses).where(eq(onlineClasses.id, classId)).limit(1);
  if (!cls) return { error: "Classe introuvable." };
  const existing = await db.select().from(classRegistrations).where(
    and(eq(classRegistrations.classId, classId), eq(classRegistrations.userId, userId))
  );
  if (existing.length === 0) {
    await db.insert(classRegistrations).values({ classId, userId });
    await notify(userId, "Inscription à une classe en direct", `Vous êtes inscrit(e) à « ${cls.title} ».`, "/classes");
  }
  revalidatePath("/classes");
  return { ok: true };
}

export async function unregisterFromClass(classId: string) {
  const userId = await requireUserId();
  await db.delete(classRegistrations).where(and(eq(classRegistrations.classId, classId), eq(classRegistrations.userId, userId)));
  revalidatePath("/classes");
  return { ok: true };
}

export async function markAllNotificationsRead() {
  const user = await getSessionUser();
  if (!user) return;
  await db.update(notifications).set({ read: true }).where(eq(notifications.userId, user.id));
  revalidatePath("/notifications");
}
