import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { groupMembers, studyGroups, users } from "@/db/schema";
import { count, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { Avatar, Badge, LEVEL_LABEL } from "@/components/ui";
import { joinGroupAction, leaveGroupAction } from "@/lib/actions/community";
import { CalendarDays, LogOut, ShieldCheck, UserPlus, Users } from "lucide-react";

export default async function GroupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [group] = await db.select().from(studyGroups).where(eq(studyGroups.id, id)).limit(1);
  if (!group) notFound();
  const [creator] = await db.select().from(users).where(eq(users.id, group.creatorId)).limit(1);
  const members = await db.select().from(groupMembers).where(eq(groupMembers.groupId, id));
  const memberUsers = await Promise.all(members.map(async (m) => {
    const [u] = await db.select().from(users).where(eq(users.id, m.userId)).limit(1);
    return { member: m, user: u };
  }));
  const user = await getSessionUser();
  const myMembership = user ? members.find((m) => m.userId === user.id) : undefined;
  const [memberCount] = await db.select({ value: count() }).from(groupMembers).where(eq(groupMembers.groupId, id));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/groupes" className="text-sm font-semibold text-slate-500 hover:text-blue-600">← Tous les groupes</Link>
      <div className="mt-5 rounded-3xl bg-[#0B1F3A] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blue">{LEVEL_LABEL[group.level]}</Badge>
          {group.specialty && <Badge tone="gray">{group.specialty}</Badge>}
        </div>
        <h1 className="mt-4 text-3xl font-extrabold">{group.name}</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-slate-300">{group.description}</p>
        <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-300">
          <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-blue-400" /> {memberCount?.value ?? members.length} membres</span>
          <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-blue-400" /> Créé le {new Date(group.createdAt).toLocaleDateString("fr-FR")}</span>
          {creator && <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-blue-400" /> Administrateur : {creator.fullName}</span>}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {user && !myMembership && (
            <form action={async () => { "use server"; await joinGroupAction(id); }}>
              <button className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500"><UserPlus className="h-4 w-4" /> Rejoindre le groupe</button>
            </form>
          )}
          {user && myMembership && (
            <form action={async () => { "use server"; await leaveGroupAction(id); }}>
              <button className="flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 text-sm font-bold ring-1 ring-white/25 transition hover:bg-white/20"><LogOut className="h-4 w-4" /> Quitter le groupe</button>
            </form>
          )}
          {!user && <Link href="/login" className="rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white">Se connecter pour rejoindre</Link>}
        </div>
      </div>

      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
        <h2 className="text-lg font-extrabold text-[#0B1F3A]">Membres ({memberUsers.length})</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {memberUsers.map(({ member, user: u }) => (
            <div key={member.id} className="flex items-center gap-3 rounded-2xl bg-[#F5F7FB] p-3 ring-1 ring-slate-200/70">
              {u && <Avatar name={u.fullName} size="h-10 w-10 text-sm" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#0B1F3A]">{u?.fullName ?? "Utilisateur"}</p>
                <p className="truncate text-xs text-slate-500">{u?.specialty ?? "Apprenant"} · Inscrit le {new Date(member.joinedAt).toLocaleDateString("fr-FR")}</p>
              </div>
              {member.role === "admin" && <Badge tone="amber">Admin</Badge>}
              {member.role === "membre" && <Badge tone="gray">Membre</Badge>}
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm text-slate-500">
          Les discussions de groupe se déroulent sur le forum communautaire : <Link href="/communaute" className="font-bold text-blue-600 hover:underline">partager une question ou une ressource</Link>.
        </p>
      </section>
    </div>
  );
}
