import { db } from "@/db";
import {
  announcements, applications, categories, comments, enrollments, groupMembers,
  internships, jobOffers, onlineClasses, posts, programs, reports, resources,
  studyGroups, users,
} from "@/db/schema";
import { count, desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";
import { ShieldCheck } from "lucide-react";

export default async function AdminPage() {
  const admin = await requireAdmin();
  void admin;

  const [
    allUsers, allPrograms, allPosts, allReports, allResources, allGroups,
    allClasses, allCategories, stageRows, jobRows, appRows,
    countUsers, countActive, countPrograms, countEnroll, countPosts, openReports,
  ] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)),
    db.select().from(programs).orderBy(desc(programs.createdAt)),
    db.select().from(posts).orderBy(desc(posts.createdAt)).limit(20),
    db.select().from(reports).orderBy(desc(reports.createdAt)).limit(20),
    db.select().from(resources).orderBy(desc(resources.createdAt)).limit(20),
    db.select().from(studyGroups).orderBy(desc(studyGroups.createdAt)),
    db.select().from(onlineClasses).orderBy(desc(onlineClasses.startsAt)),
    db.select().from(categories),
    db.select().from(internships),
    db.select().from(jobOffers),
    db.select().from(applications).orderBy(desc(applications.createdAt)).limit(20),
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(users).where(eq(users.isActive, true)),
    db.select({ value: count() }).from(programs),
    db.select({ value: count() }).from(enrollments),
    db.select({ value: count() }).from(posts),
    db.select({ value: count() }).from(reports).where(eq(reports.status, "en_attente")),
  ]);

  const programCounts = await Promise.all(
    allPrograms.map(async (p) => {
      const [r] = await db.select({ value: count() }).from(enrollments).where(eq(enrollments.programId, p.id));
      return { id: p.id, title: p.title, slug: p.slug, status: p.status, isFree: p.isFree, level: p.level, enrollmentCount: Number(r?.value ?? 0) };
    })
  );

  const postAuthors = await Promise.all(allPosts.map(async (p) => {
    const [a] = await db.select().from(users).where(eq(users.id, p.userId)).limit(1);
    return a?.fullName ?? "Utilisateur";
  }));
  const resourceAuthors = await Promise.all(allResources.map(async (r) => {
    const [a] = await db.select().from(users).where(eq(users.id, r.authorId)).limit(1);
    return a?.fullName ?? "Utilisateur";
  }));
  const reportReporters = await Promise.all(allReports.map(async (r) => {
    const [a] = await db.select().from(users).where(eq(users.id, r.reporterId)).limit(1);
    return a?.fullName ?? "Utilisateur";
  }));
  const groupCounts = await Promise.all(allGroups.map(async (g) => {
    const [r] = await db.select({ value: count() }).from(groupMembers).where(eq(groupMembers.groupId, g.id));
    return { id: g.id, name: g.name, memberCount: Number(r?.value ?? 0) };
  }));
  const appApplicants = await Promise.all(appRows.map(async (a) => {
    const [u] = await db.select().from(users).where(eq(users.id, a.userId)).limit(1);
    return u?.fullName ?? "Utilisateur";
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B1F3A] text-white"><ShieldCheck className="h-6 w-6" /></span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1F3A] sm:text-3xl">Administration NEXORA</h1>
          <p className="text-sm text-slate-500">Gestion des utilisateurs, des contenus, des offres et des statistiques de la plateforme.</p>
        </div>
      </div>

      <AdminPanel
        stats={{
          users: Number(countUsers[0]?.value ?? 0),
          activeLearners: Number(countActive[0]?.value ?? 0),
          programs: Number(countPrograms[0]?.value ?? 0),
          enrollments: Number(countEnroll[0]?.value ?? 0),
          posts: Number(countPosts[0]?.value ?? 0),
          openReports: Number(openReports[0]?.value ?? 0),
        }}
        users={allUsers.map((u) => ({ id: u.id, email: u.email, fullName: u.fullName, role: u.role, isActive: u.isActive, specialty: u.specialty, city: u.city, createdAt: u.createdAt.toISOString() }))}
        programs={programCounts}
        posts={allPosts.map((p, i) => ({ id: p.id, content: p.content, authorName: postAuthors[i], createdAt: p.createdAt.toISOString() }))}
        resources={allResources.map((r, i) => ({ id: r.id, title: r.title, authorName: resourceAuthors[i] }))}
        reports={allReports.map((r, i) => ({ id: r.id, targetType: r.targetType, reason: r.reason, status: r.status, reporterName: reportReporters[i], createdAt: r.createdAt.toISOString() }))}
        offers={[
          ...stageRows.map((s) => ({ kind: "stage" as const, id: s.id, title: s.title, company: s.company, city: s.city, status: s.status })),
          ...jobRows.map((j) => ({ kind: "emploi" as const, id: j.id, title: j.title, company: j.company, city: j.city, status: j.status })),
        ]}
        applications={appRows.map((a, i) => ({ id: a.id, offerType: a.offerType, offerId: a.offerId, applicantName: appApplicants[i], status: a.status, createdAt: a.createdAt.toISOString(), hasCv: !!a.cvData }))}
        groups={groupCounts}
        classes={allClasses.map((c) => ({ id: c.id, title: c.title, startsAt: c.startsAt.toISOString(), status: c.status }))}
        categories={allCategories.map((c) => ({ id: c.id, name: c.name }))}
        recentUsers={allUsers.slice(0, 6).map((u) => ({ id: u.id, email: u.email, fullName: u.fullName, role: u.role, isActive: u.isActive, specialty: u.specialty, city: u.city, createdAt: u.createdAt.toISOString() }))}
        topPrograms={[...programCounts].sort((a, b) => b.enrollmentCount - a.enrollmentCount).slice(0, 5)}
      />
    </div>
  );
}
