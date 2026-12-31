import Link from "next/link";
import { db } from "@/db";
import { classRegistrations, onlineClasses, users } from "@/db/schema";
import { count, desc, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { Avatar, Badge, EmptyState, SectionHeading } from "@/components/ui";
import { registerForClass, unregisterFromClass } from "@/lib/actions/learning";
import { CalendarDays, CheckCircle2, Clock, ExternalLink, Video } from "lucide-react";

export default async function ClassesPage() {
  const user = await getSessionUser();
  const classes = await db.select().from(onlineClasses).orderBy(desc(onlineClasses.startsAt));
  const myRegs = user ? await db.select().from(classRegistrations).where(eq(classRegistrations.userId, user.id)) : [];
  const myClassIds = new Set(myRegs.map((r) => r.classId));

  const classData = await Promise.all(
    classes.map(async (c) => {
      const [trainer] = await db.select().from(users).where(eq(users.id, c.trainerId)).limit(1);
      const [regs] = await db.select({ value: count() }).from(classRegistrations).where(eq(classRegistrations.classId, c.id));
      return { ...c, trainerName: trainer?.fullName ?? "NEXORA", trainerSpecialty: trainer?.specialty ?? null, participantCount: Number(regs?.value ?? 0) };
    })
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="En direct"
        title="Classes en ligne"
        text="Sessions interactives avec les formateurs, en visioconférence Jitsi. Inscrivez-vous pour recevoir le lien de la réunion."
      />
      {classData.length === 0 ? (
        <EmptyState icon={<Video className="h-7 w-7" />} title="Aucune classe planifiée" text="Les formateurs publieront prochainement de nouvelles sessions en direct." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {classData.map((c) => {
            const registered = myClassIds.has(c.id);
            const isPast = new Date(c.startsAt) < new Date();
            return (
              <article key={c.id} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <Badge tone={isPast ? "gray" : "green"}>{isPast ? "Terminée" : "À venir"}</Badge>
                  <span className="flex items-center gap-1 text-xs font-semibold text-slate-500"><Clock className="h-3.5 w-3.5" /> {c.durationMin} min</span>
                </div>
                <h3 className="mt-3 font-bold leading-snug text-[#0B1F3A]">{c.title}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{c.description}</p>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-blue-600" /> {new Date(c.startsAt).toLocaleString("fr-FR")}</p>
                  <p className="flex items-center gap-2"><Avatar name={c.trainerName} size="h-6 w-6 text-[10px]" /> {c.trainerName}{c.trainerSpecialty ? ` · ${c.trainerSpecialty}` : ""}</p>
                  <p className="flex items-center gap-2"><Video className="h-4 w-4 text-blue-600" /> {c.participantCount} participant(s) inscrit(s)</p>
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  {registered && c.meetingUrl && !isPast ? (
                    <a href={c.meetingUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700">
                      <ExternalLink className="h-4 w-4" /> Rejoindre la réunion
                    </a>
                  ) : null}
                  {user && !isPast && !registered && (
                    <form action={async () => { "use server"; await registerForClass(c.id); }}>
                      <button className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">S'inscrire à la classe</button>
                    </form>
                  )}
                  {user && registered && !isPast && (
                    <form action={async () => { "use server"; await unregisterFromClass(c.id); }}>
                      <button className="w-full rounded-xl bg-slate-100 py-2.5 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-200">Se désinscrire</button>
                    </form>
                  )}
                  {!user && !isPast && (
                    <Link href="/login" className="rounded-xl bg-blue-600 py-2.5 text-center text-sm font-bold text-white">Se connecter pour s'inscrire</Link>
                  )}
                  {registered && <p className="flex items-center justify-center gap-1 text-xs font-semibold text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" /> Inscription confirmée</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
