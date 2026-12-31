"use server";

import { db } from "@/db";
import { comments, groupMembers, likes, posts, reports, studyGroups } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function requireUserId(): Promise<string> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user.id;
}

export async function createPostAction(formData: FormData) {
  const userId = await requireUserId();
  const content = String(formData.get("content") ?? "").trim();
  const specialty = String(formData.get("specialty") ?? "").trim() || null;
  if (content.length < 3) return { error: "Votre publication est trop courte." };
  if (content.length > 2000) return { error: "Votre publication ne doit pas dépasser 2000 caractères." };
  await db.insert(posts).values({ userId, content, specialty });
  revalidatePath("/communaute");
  return { ok: true };
}

export async function toggleLikeAction(postId: string) {
  const userId = await requireUserId();
  const existing = await db.select().from(likes).where(and(eq(likes.postId, postId), eq(likes.userId, userId)));
  if (existing.length > 0) {
    await db.delete(likes).where(eq(likes.id, existing[0].id));
  } else {
    await db.insert(likes).values({ postId, userId });
  }
  revalidatePath("/communaute");
}

export async function addCommentAction(formData: FormData) {
  const userId = await requireUserId();
  const postId = String(formData.get("postId") ?? "");
  const content = String(formData.get("content") ?? "").trim();
  if (!postId || content.length < 2) return;
  await db.insert(comments).values({ postId, userId, content });
  revalidatePath("/communaute");
}

export async function reportContentAction(formData: FormData) {
  const userId = await requireUserId();
  const targetType = String(formData.get("targetType") ?? "post");
  const targetId = String(formData.get("targetId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!targetId || reason.length < 5) return { error: "Veuillez indiquer un motif de signalement (5 caractères minimum)." };
  await db.insert(reports).values({ reporterId: userId, targetType, targetId, reason });
  return { ok: true, message: "Merci, votre signalement a bien été transmis à la modération." };
}

export async function joinGroupAction(groupId: string) {
  const userId = await requireUserId();
  const existing = await db.select().from(groupMembers).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));
  if (existing.length === 0) {
    await db.insert(groupMembers).values({ groupId, userId, role: "membre" });
  }
  revalidatePath("/groupes");
  revalidatePath(`/groupes/${groupId}`);
  return { ok: true };
}

export async function leaveGroupAction(groupId: string) {
  const userId = await requireUserId();
  await db.delete(groupMembers).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));
  revalidatePath("/groupes");
  revalidatePath(`/groupes/${groupId}`);
  return { ok: true };
}

export async function createGroupAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const specialty = String(formData.get("specialty") ?? "").trim() || null;
  const level = String(formData.get("level") ?? "debutant");
  if (name.length < 3) return { error: "Le nom du groupe doit contenir au moins 3 caractères." };
  if (description.length < 10) return { error: "Veuillez décrire le groupe (10 caractères minimum)." };
  if (!["debutant", "intermediaire", "avance"].includes(level)) return { error: "Niveau invalide." };
  const [group] = await db.insert(studyGroups).values({ name, description, specialty, level: level as "debutant" | "intermediaire" | "avance", creatorId: user.id }).returning();
  await db.insert(groupMembers).values({ groupId: group.id, userId: user.id, role: "admin" });
  revalidatePath("/groupes");
  redirect(`/groupes/${group.id}`);
}
