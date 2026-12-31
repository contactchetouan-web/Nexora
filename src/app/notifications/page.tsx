import Link from "next/link";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { Badge, SectionHeading } from "@/components/ui";
import { markAllNotificationsRead } from "@/lib/actions/learning";
import { Bell, CheckCheck } from "lucide-react";

export default async function NotificationsPage() {
  const user = await requireUser();
  const rows = await db.select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(50);
  const unread = rows.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SectionHeading
        eyebrow="Centre de notifications"
        title="Notifications"
        text={`${unread} notification(s) non lue(s).`}
        action={unread > 0 ? (
          <form action={markAllNotificationsRead}>
            <button className="flex items-center gap-2 rounded-full bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#122c52]">
              <CheckCheck className="h-4 w-4" /> Tout marquer comme lu
            </button>
          </form>
        ) : undefined}
      />
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">Aucune notification pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((n) => (
            <div key={n.id} className={`flex gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ${n.read ? "ring-slate-200/80" : "ring-blue-300"}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${n.read ? "bg-slate-100 text-slate-500" : "bg-blue-100 text-blue-600"}`}>
                <Bell className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-[#0B1F3A]">{n.title}</p>
                  {!n.read && <Badge tone="blue">Non lue</Badge>}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{n.message}</p>
                <p className="mt-1 text-xs text-slate-400">{new Date(n.createdAt).toLocaleString("fr-FR")}</p>
                {n.link && <Link href={n.link} className="mt-2 inline-block text-sm font-bold text-blue-600 hover:underline">Voir →</Link>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
