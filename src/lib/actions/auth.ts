"use server";

import { createHash, randomBytes } from "crypto";
import { db } from "@/db";
import { passwordResets, users } from "@/db/schema";
import { eq, gt } from "drizzle-orm";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export type AuthResult = { error?: string; ok?: boolean; message?: string; resetLink?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function registerAction(formData: FormData): Promise<AuthResult> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  const role = String(formData.get("role") ?? "apprenant");
  const terms = formData.get("terms");

  if (fullName.length < 3) return { error: "Veuillez saisir votre nom complet (3 caractères minimum)." };
  if (!EMAIL_RE.test(email)) return { error: "Veuillez saisir une adresse e-mail valide." };
  if (password.length < 8) return { error: "Le mot de passe doit contenir au moins 8 caractères." };
  if (password !== confirm) return { error: "La confirmation du mot de passe ne correspond pas." };
  if (role !== "apprenant" && role !== "formateur") return { error: "Type de compte invalide." };
  if (!terms) return { error: "Vous devez accepter les conditions d'utilisation et la politique de confidentialité." };

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) return { error: "Un compte existe déjà avec cette adresse e-mail. Connectez-vous plutôt." };

  const passwordHash = await hashPassword(password);
  const [user] = await db.insert(users).values({ email, passwordHash, fullName, role }).returning();
  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function loginAction(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const remember = formData.get("remember") === "on";

  if (!EMAIL_RE.test(email)) return { error: "Veuillez saisir une adresse e-mail valide." };
  if (!password) return { error: "Veuillez saisir votre mot de passe." };

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Adresse e-mail ou mot de passe incorrect." };
  }
  if (!user.isActive) return { error: "Ce compte a été suspendu. Contactez l'administration." };
  if (!remember) {
    // Session courte : on crée quand même une session mais on la limite via cookie dans createSession
  }
  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(user.role === "admin" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordResetAction(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Veuillez saisir une adresse e-mail valide." };
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    // Réponse générique pour ne pas révéler l'existence du compte
    return { ok: true, message: "Si un compte est associé à cet e-mail, un lien de réinitialisation a été généré." };
  }
  const token = randomBytes(24).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await db.insert(passwordResets).values({
    userId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });
  // En production, ce lien serait envoyé par e-mail (service SMTP à configurer).
  // En démonstration, le lien est affiché à l'utilisateur pour tester le parcours complet.
  return {
    ok: true,
    message: "Lien de réinitialisation généré. En production, il serait envoyé par e-mail.",
    resetLink: `/reinitialiser?token=${token}`,
  };
}

export async function resetPasswordAction(formData: FormData): Promise<AuthResult> {
  const token = String(formData.get("token") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  if (!token) return { error: "Token de réinitialisation manquant." };
  if (password.length < 8) return { error: "Le mot de passe doit contenir au moins 8 caractères." };
  if (password !== confirm) return { error: "La confirmation ne correspond pas." };
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const [reset] = await db
    .select()
    .from(passwordResets)
    .where(eq(passwordResets.tokenHash, tokenHash))
    .limit(1);
  if (!reset || reset.used || reset.expiresAt < new Date()) {
    return { error: "Lien invalide ou expiré. Demandez un nouveau lien." };
  }
  await db.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, reset.userId));
  await db.update(passwordResets).set({ used: true }).where(eq(passwordResets.id, reset.id));
  return { ok: true, message: "Mot de passe réinitialisé. Vous pouvez maintenant vous connecter." };
}

export async function verifyResetToken(token: string): Promise<boolean> {
  if (!token) return false;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const [reset] = await db.select().from(passwordResets).where(eq(passwordResets.tokenHash, tokenHash)).limit(1);
  return !!reset && !reset.used && reset.expiresAt > new Date();
}
