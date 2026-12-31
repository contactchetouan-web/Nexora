import { cookies } from "next/headers";
import { createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { notifications, sessions, users, type users as usersTable } from "@/db/schema";
import { eq, gt, and } from "drizzle-orm";
import { redirect } from "next/navigation";

export type SafeUser = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatarUrl: string | null;
  bio: string | null;
  city: string | null;
  institution: string | null;
  specialty: string | null;
  skills: string | null;
  interests: string | null;
  isActive: boolean;
};

export const SESSION_COOKIE = "nx_session";
const SESSION_DAYS = 7;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  }
  store.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SafeUser | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const rows = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));
    if (rows.length === 0) return null;
    const [user] = await db.select().from(users).where(eq(users.id, rows[0].userId)).limit(1);
    if (!user || !user.isActive) return null;
    return toSafeUser(user);
  } catch {
    return null;
  }
}

export function toSafeUser(u: typeof usersTable.$inferSelect): SafeUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    avatarUrl: u.avatarUrl,
    bio: u.bio,
    city: u.city,
    institution: u.institution,
    specialty: u.specialty,
    skills: u.skills,
    interests: u.interests,
    isActive: u.isActive,
  };
}

export async function requireUser(): Promise<SafeUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<SafeUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

export async function notify(
  userId: string,
  title: string,
  message: string,
  link?: string,
  type = "info"
) {
  await db.insert(notifications).values({ userId, title, message, link, type });
}
