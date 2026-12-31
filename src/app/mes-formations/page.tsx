import Link from "next/link";
import { db } from "@/db";
import { certificates, enrollments, programs } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { Badge, EmptyState, LEVEL_LABEL, ProgressBar, SectionHeading } from "@/components/ui";
import { Award, BookOpen, PlayCircle, GraduationCap } from "lucide-react";

export default async function MyProgramsPage() {
  const user = await requireUser();
  const myEnrollments = await db.select().from(enrollments).where(eq(enrollments.userId, user.id)).orderBy(desc(enrollments.enrolledAt));
  const myCerts = await db.select().from(certificates).where(eq(certificates.userId, user.id));

  const items = await Promise.all(
    myEnrollments.map(async (e) => {
      const [p] = await db.select().from(programs).where(eq(programs.id, e.programId)).limit(1);
      return p ? { ...p, enrollment: e } : null;
    })
  ).then((r) => r.filter(Boolean) as NonNullable<(typeof r)[number]>[]);

  const certPrograms = await Promise.all(
    myCerts.map(async (c) => {
      const [p] = await db.select().from(programs).where(eq(programs.id, c.programId)).limit(1);
      return p ? { cert: c, program: p } : null;
    })
  ).then((r) => r.filter(Boolean) as NonNullable<(typeof r)[number]>[]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Mon espace d'apprentissage"
        title="Mes formations"
        text="Retrouvez vos formations, continuez là où vous vous êtes arrêtés et consultez vos certificats."
        action={<Link href="/formations" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">Explorer le catalogue</Link>}
      />

      {items.length === 0 ? (
        <EmptyState icon={<GraduationCap className="h-7 w-7" />} title="Aucune formation pour le moment" text="Inscrivez-vous à une formation du catalogue pour commencer à apprendre." action={<Link href="/formations" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">Découvrir les formations</Link>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <Link key={p.id} href={`/mes-formations/${p.slug}`} className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-md">
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt={p.title} className="h-40 w-full object-cover" />
              ) : (
                <div className="flex h-40 items-center justify-center bg-blue-50 text-blue-600"><BookOpen className="h-8 w-8" /></div>
              )}
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <Badge tone={p.enrollment.status === "terminee" ? "green" : "blue"}>{p.enrollment.status === "terminee" ? "Terminée" : "En cours"}</Badge>
                  <Badge tone="gray">{LEVEL_LABEL[p.level]}</Badge>
                </div>
                <h3 className="mt-3 font-bold text-[#0B1F3A]">{p.title}</h3>
                <div className="mt-3 flex items-center gap-2"><ProgressBar value={p.enrollment.progress} className="flex-1" /><span className="text-xs font-bold text-blue-600">{p.enrollment.progress}%</span></div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-blue-600">{p.enrollment.progress >= 100 ? "Revoir la formation" : "Continuer"} <PlayCircle className="h-4 w-4" /></span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {certPrograms.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-[#0B1F3A]"><Award className="h-5 w-5 text-amber-500" /> Mes certificats</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certPrograms.map(({ cert, program }) => (
              <div key={cert.id} className="rounded-2xl bg-gradient-to-br from-[#0B1F3A] to-blue-700 p-5 text-white shadow-sm">
                <Award className="h-8 w-8 text-amber-400" />
                <h3 className="mt-3 font-bold">{program.title}</h3>
                <p className="mt-1 text-sm text-slate-300">Délivré le {new Date(cert.issuedAt).toLocaleDateString("fr-FR")}</p>
                <p className="mt-1 font-mono text-xs text-blue-300">{cert.code}</p>
                <Link href={`/certificat/${cert.id}`} target="_blank" className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0B1F3A] transition hover:bg-blue-50">Afficher le certificat</Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
