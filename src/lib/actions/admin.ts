"use server";

import { db } from "@/db";
import {
  announcements, categories, comments, internships, jobOffers, modules,
  notifications, onlineClasses, posts, programs, reports, resources, studyGroups, users,
} from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getSessionUser, notify } from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function requireAdmin(): Promise<{ id: string }> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/dashboard");
  return { id: user.id };
}

export async function setUserActiveAction(userId: string, active: boolean) {
  await requireAdmin();
  if (userId) await db.update(users).set({ isActive: active }).where(eq(users.id, userId));
  revalidatePath("/admin");
  return { ok: true };
}

export async function setUserRoleAction(userId: string, role: string) {
  const admin = await requireAdmin();
  if (admin.id === userId) return { error: "Vous ne pouvez pas modifier votre propre rôle." };
  if (!["apprenant", "formateur", "admin"].includes(role)) return { error: "Rôle invalide." };
  await db.update(users).set({ role: role as "apprenant" | "formateur" | "admin" }).where(eq(users.id, userId));
  revalidatePath("/admin");
  return { ok: true };
}

export async function deletePostAction(postId: string) {
  await requireAdmin();
  await db.delete(posts).where(eq(posts.id, postId));
  revalidatePath("/admin");
  revalidatePath("/communaute");
  return { ok: true };
}

export async function deleteCommentAction(commentId: string) {
  await requireAdmin();
  await db.delete(comments).where(eq(comments.id, commentId));
  revalidatePath("/admin");
  revalidatePath("/communaute");
  return { ok: true };
}

export async function deleteResourceAction(resourceId: string) {
  await requireAdmin();
  await db.delete(resources).where(eq(resources.id, resourceId));
  revalidatePath("/admin");
  revalidatePath("/ressources");
  return { ok: true };
}

export async function resolveReportAction(reportId: string, status: "traite" | "rejete") {
  await requireAdmin();
  await db.update(reports).set({ status }).where(eq(reports.id, reportId));
  revalidatePath("/admin");
  return { ok: true };
}

export async function createAnnouncementAction(formData: FormData) {
  const admin = await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const pinned = formData.get("pinned") === "on";
  if (title.length < 3) return { error: "Le titre doit contenir au moins 3 caractères." };
  if (content.length < 10) return { error: "Le contenu doit contenir au moins 10 caractères." };
  const [ann] = await db.insert(announcements).values({ title, content, authorId: admin.id, pinned }).returning();
  const allUsers = await db.select({ id: users.id }).from(users);
  for (const u of allUsers) {
    await notify(u.id, "Nouvelle annonce", title, "/dashboard", "annonce");
  }
  void ann;
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true, message: "Annonce publiée et notification envoyée à tous les utilisateurs." };
}

export async function createProgramAction(formData: FormData) {
  const admin = await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const level = String(formData.get("level") ?? "debutant");
  const durationHours = String(formData.get("durationHours") ?? "10");
  const price = String(formData.get("price") ?? "0");
  const isFree = String(formData.get("price") ?? "0") === "0";
  if (title.length < 3) return { error: "Le titre doit contenir au moins 3 caractères." };
  if (!categoryId) return { error: "Veuillez choisir une catégorie." };
  if (description.length < 20) return { error: "La description doit contenir au moins 20 caractères." };
  const slug = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + "-" + Date.now().toString(36);
  const [program] = await db.insert(programs).values({
    categoryId, trainerId: admin.id, title, slug, description,
    level: level as "debutant" | "intermediaire" | "avance",
    durationHours: isNaN(Number(durationHours)) ? "10" : durationHours,
    price: isNaN(Number(price)) ? "0" : price, isFree, status: "publique",
  }).returning();
  await db.insert(modules).values({ programId: program.id, title: "Module 1 : Introduction", position: 0 });
  revalidatePath("/admin");
  revalidatePath("/formations");
  return { ok: true, message: "Formation créée. Ajoutez ensuite des modules et des leçons." };
}

export async function deleteProgramAction(programId: string) {
  await requireAdmin();
  await db.delete(programs).where(eq(programs.id, programId));
  revalidatePath("/admin");
  revalidatePath("/formations");
  return { ok: true };
}

export async function createClassAction(formData: FormData) {
  const admin = await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const startsAtRaw = String(formData.get("startsAt") ?? "");
  const durationMin = Number(formData.get("durationMin") ?? 60) || 60;
  if (title.length < 3) return { error: "Le titre doit contenir au moins 3 caractères." };
  if (description.length < 10) return { error: "La description doit contenir au moins 10 caractères." };
  const startsAt = new Date(startsAtRaw);
  if (isNaN(startsAt.getTime())) return { error: "Date et heure invalides." };
  const meetingUrl = `https://meet.jit.si/NEXORA-${Date.now().toString(36).toUpperCase()}`;
  await db.insert(onlineClasses).values({ title, description, trainerId: admin.id, startsAt, durationMin, meetingUrl, status: "planifiee" });
  revalidatePath("/admin");
  revalidatePath("/classes");
  return { ok: true, message: "Classe en direct créée avec un lien de réunion Jitsi." };
}

export async function deleteClassAction(classId: string) {
  await requireAdmin();
  await db.delete(onlineClasses).where(eq(onlineClasses.id, classId));
  revalidatePath("/admin");
  revalidatePath("/classes");
  return { ok: true };
}

export async function setOfferStatusAction(kind: "stage" | "emploi", offerId: string, status: string) {
  await requireAdmin();
  if (kind === "stage") await db.update(internships).set({ status: status as "ouverte" | "cloture" }).where(eq(internships.id, offerId));
  else await db.update(jobOffers).set({ status: status as "ouverte" | "cloture" }).where(eq(jobOffers.id, offerId));
  revalidatePath("/admin");
  revalidatePath("/emplois");
  return { ok: true };
}

export async function deleteGroupAction(groupId: string) {
  await requireAdmin();
  await db.delete(studyGroups).where(eq(studyGroups.id, groupId));
  revalidatePath("/admin");
  revalidatePath("/groupes");
  return { ok: true };
}

export async function reviewApplicationAction(applicationId: string, status: "acceptee" | "refusee" | "en_attente") {
  await requireAdmin();
  const { applications } = await import("@/db/schema");
  await db.update(applications).set({ status }).where(eq(applications.id, applicationId));
  revalidatePath("/admin");
  return { ok: true };
}

export async function notifyAllAction(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  if (title.length < 3 || message.length < 10) return { error: "Titre et message (10 caractères minimum) requis." };
  const allUsers = await db.select({ id: users.id }).from(users);
  for (const u of allUsers) await notify(u.id, title, message, "/notifications");
  revalidatePath("/admin");
  return { ok: true, message: `Notification envoyée à ${allUsers.length} utilisateur(s).` };
}

export { categories };
