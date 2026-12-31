"use server";

import { db } from "@/db";
import { applications, internships, jobOffers, resources, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function requireUserId(): Promise<string> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user.id;
}

export async function applyToOfferAction(formData: FormData) {
  const userId = await requireUserId();
  const offerType = String(formData.get("offerType") ?? "");
  const offerId = String(formData.get("offerId") ?? "");
  const message = String(formData.get("message") ?? "").trim();
  if (!offerId || !["stage", "emploi"].includes(offerType)) return { error: "Offre introuvable." };
  if (message.length < 10) return { error: "Votre lettre de motivation doit contenir au moins 10 caractères." };

  let cvFileName: string | null = null;
  let cvData: string | null = null;
  const cv = formData.get("cv");
  if (cv instanceof File && cv.size > 0) {
    if (cv.size > 2 * 1024 * 1024) return { error: "Le CV ne doit pas dépasser 2 Mo." };
    const buf = Buffer.from(await cv.arrayBuffer());
    cvFileName = cv.name;
    cvData = buf.toString("base64");
  }
  await db.insert(applications).values({ offerType, offerId, userId, message, cvFileName, cvData });
  revalidatePath("/emplois");
  return { ok: true, message: "Candidature envoyée avec succès !" };
}

export async function createResourceAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim() || null;
  const specialty = String(formData.get("specialty") ?? "").trim() || null;
  const externalUrl = String(formData.get("externalUrl") ?? "").trim() || null;
  if (title.length < 3) return { error: "Le titre doit contenir au moins 3 caractères." };
  if (description.length < 10) return { error: "La description doit contenir au moins 10 caractères." };

  let fileName: string | null = null;
  let fileType: string | null = null;
  let fileSize: number | null = null;
  let fileData: string | null = null;
  const file = formData.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) return { error: "Le fichier ne doit pas dépasser 5 Mo." };
    const buf = Buffer.from(await file.arrayBuffer());
    fileName = file.name;
    fileType = file.type || "application/octet-stream";
    fileSize = file.size;
    fileData = buf.toString("base64");
  }
  if (!fileData && !externalUrl) return { error: "Ajoutez un fichier ou une URL externe." };
  await db.insert(resources).values({
    title, description, category, specialty, authorId: user.id,
    fileName, fileType, fileSize, fileData, externalUrl,
  });
  revalidatePath("/ressources");
  return { ok: true, message: "Ressource publiée avec succès !" };
}

export async function updateProfileAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim() || null;
  const city = String(formData.get("city") ?? "").trim() || null;
  const institution = String(formData.get("institution") ?? "").trim() || null;
  const specialty = String(formData.get("specialty") ?? "").trim() || null;
  const skills = String(formData.get("skills") ?? "").trim() || null;
  const interests = String(formData.get("interests") ?? "").trim() || null;
  if (fullName.length < 3) return { error: "Le nom complet doit contenir au moins 3 caractères." };
  await db.update(users).set({ fullName, bio, city, institution, specialty, skills, interests, updatedAt: new Date() }).where(eq(users.id, user.id));
  revalidatePath("/profil");
  revalidatePath("/", "layout");
  return { ok: true, message: "Profil mis à jour avec succès !" };
}
