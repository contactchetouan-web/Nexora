"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, BellRing, BookOpen, CalendarDays, Check, Flag, Loader2, Megaphone, ShieldCheck, Trash2, UserCheck, UserX, Users, X } from "lucide-react";
import {
  createAnnouncementAction, createClassAction, createProgramAction, deleteClassAction,
  deleteGroupAction, deletePostAction, deleteProgramAction, deleteResourceAction,
  notifyAllAction, resolveReportAction, reviewApplicationAction, setOfferStatusAction,
  setUserActiveAction, setUserRoleAction,
} from "@/lib/actions/admin";
import { useActionForm } from "@/components/useActionForm";

export type AdminUser = { id: string; email: string; fullName: string; role: string; isActive: boolean; specialty: string | null; city: string | null; createdAt: string };
export type AdminProgram = { id: string; title: string; slug: string; status: string; isFree: boolean; level: string; enrollmentCount: number };
export type AdminPost = { id: string; content: string; authorName: string; createdAt: string };
export type AdminReport = { id: string; targetType: string; reason: string; status: string; reporterName: string; createdAt: string };
export type AdminOffer = { kind: "stage" | "emploi"; id: string; title: string; company: string; city: string; status: string };
export type AdminApplication = { id: string; offerType: string; offerId: string; applicantName: string; status: string; createdAt: string; hasCv: boolean };
export type AdminGroup = { id: string; name: string; memberCount: number };
export type AdminClass = { id: string; title: string; startsAt: string; status: string };
export type AdminCategory = { id: string; name: string };
export type AdminResource = { id: string; title: string; authorName: string };

const TABS = [
  { id: "apercu", label: "Vue d'ensemble" },
  { id: "utilisateurs", label: "Utilisateurs" },
  { id: "formations", label: "Formations" },
  { id: "contenus", label: "Contenus" },
  { id: "signalements", label: "Signalements" },
  { id: "offres", label: "Offres" },
  { id: "candidatures", label: "Candidatures" },
  { id: "annonces", label: "Annonces & notifications" },
  { id: "classes", label: "Classes en direct" },
] as const;

export default function AdminPanel(props: {
  stats: { users: number; activeLearners: number; programs: number; enrollments: number; posts: number; openReports: number };
  users: AdminUser[];
  programs: AdminProgram[];
  posts: AdminPost[];
  resources: AdminResource[];
  reports: AdminReport[];
  offers: AdminOffer[];
  applications: AdminApplication[];
  groups: AdminGroup[];
  classes: AdminClass[];
  categories: AdminCategory[];
  recentUsers: AdminUser[];
  topPrograms: AdminProgram[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("apercu");
  const router = useRouter();
  const refresh = () => router.refresh();

  const announcementForm = useActionForm(createAnnouncementAction);
  const programForm = useActionForm(createProgramAction);
  const classForm = useActionForm(createClassAction);
  const notifyForm = useActionForm(notifyAllAction);

  const inputCls = "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div>
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === t.id ? "bg-[#0B1F3A] text-white" : "text-slate-600 hover:bg-slate-100"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "apercu" && (
        <div className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Utilisateurs inscrits", value: props.stats.users, icon: Users },
              { label: "Apprenants actifs", value: props.stats.activeLearners, icon: UserCheck },
              { label: "Formations", value: props.stats.programs, icon: BookOpen },
              { label: "Inscriptions", value: props.stats.enrollments, icon: Check },
              { label: "Publications", value: props.stats.posts, icon: Megaphone },
              { label: "Signalements ouverts", value: props.stats.openReports, icon: Flag },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><s.icon className="h-5 w-5" /></span>
                <p className="mt-3 text-3xl font-extrabold text-[#0B1F3A]">{s.value}</p>
                <p className="text-sm text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
              <h3 className="font-extrabold text-[#0B1F3A]">Formations les plus populaires</h3>
              <ul className="mt-4 space-y-3">
                {props.topPrograms.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-medium text-slate-800">{p.title}</span>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">{p.enrollmentCount} inscriptions</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
              <h3 className="font-extrabold text-[#0B1F3A]">Inscriptions récentes</h3>
              <ul className="mt-4 space-y-3">
                {props.recentUsers.map((u) => (
                  <li key={u.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-medium text-slate-800">{u.fullName} <span className="font-normal text-slate-400">({u.email})</span></span>
                    <span className="shrink-0 text-xs text-slate-400">{new Date(u.createdAt).toLocaleDateString("fr-FR")}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === "utilisateurs" && (
        <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-5 py-4">Utilisateur</th><th className="px-5 py-4">Rôle</th><th className="px-5 py-4">Statut</th><th className="px-5 py-4">Inscrit le</th><th className="px-5 py-4 text-right">Actions</th>
            </tr></thead>
            <tbody>
              {props.users.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 last:border-0">
                  <td className="px-5 py-4"><p className="font-bold text-[#0B1F3A]">{u.fullName}</p><p className="text-xs text-slate-400">{u.email}{u.city ? ` · ${u.city}` : ""}</p></td>
                  <td className="px-5 py-4">
                    <select defaultValue={u.role} onChange={async (e) => { await setUserRoleAction(u.id, e.target.value); refresh(); }} className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm">
                      <option value="apprenant">Apprenant</option>
                      <option value="formateur">Formateur</option>
                      <option value="admin">Administrateur</option>
                    </select>
                  </td>
                  <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${u.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{u.isActive ? "Actif" : "Suspendu"}</span></td>
                  <td className="px-5 py-4 text-slate-500">{new Date(u.createdAt).toLocaleDateString("fr-FR")}</td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={async () => { await setUserActiveAction(u.id, !u.isActive); refresh(); }} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${u.isActive ? "bg-red-50 text-red-700 hover:bg-red-100" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}>
                      {u.isActive ? "Suspendre" : "Réactiver"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "formations" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form onSubmit={programForm.handleSubmit} className="h-fit space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="font-extrabold text-[#0B1F3A]">Nouvelle formation</h3>
            {programForm.state?.error && <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="h-4 w-4" /> {programForm.state.error}</p>}
            {programForm.state?.ok && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"><Check className="h-4 w-4" /> {programForm.state.message}</p>}
            <div><label className="text-sm font-semibold text-slate-700">Titre *</label><input name="title" required className={`${inputCls} mt-1.5`} /></div>
            <div><label className="text-sm font-semibold text-slate-700">Catégorie *</label>
              <select name="categoryId" required className={`${inputCls} mt-1.5`}><option value="">Choisir…</option>{props.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </div>
            <div><label className="text-sm font-semibold text-slate-700">Description *</label><textarea name="description" required rows={3} className={`${inputCls} mt-1.5`} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-sm font-semibold text-slate-700">Niveau</label><select name="level" defaultValue="debutant" className={`${inputCls} mt-1.5`}><option value="debutant">Débutant</option><option value="intermediaire">Intermédiaire</option><option value="avance">Avancé</option></select></div>
              <div><label className="text-sm font-semibold text-slate-700">Heures</label><input name="durationHours" type="number" min={1} defaultValue={10} className={`${inputCls} mt-1.5`} /></div>
              <div><label className="text-sm font-semibold text-slate-700">Prix (MAD)</label><input name="price" type="number" min={0} defaultValue={0} className={`${inputCls} mt-1.5`} /></div>
            </div>
            <button disabled={programForm.pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
              {programForm.pending && <Loader2 className="h-4 w-4 animate-spin" />} Créer la formation
            </button>
          </form>
          <div className="space-y-3 lg:col-span-2">
            {props.programs.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-[#0B1F3A]">{p.title}</p>
                  <p className="text-xs text-slate-500">{p.level} · {p.isFree ? "Gratuite" : "Payante"} · {p.enrollmentCount} inscription(s) · {p.status}</p>
                </div>
                <button onClick={async () => { await deleteProgramAction(p.id); refresh(); }} className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Supprimer</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "contenus" && (
        <div className="mt-6 space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="font-extrabold text-[#0B1F3A]">Publications du forum</h3>
            <div className="mt-4 space-y-3">
              {props.posts.map((p) => (
                <div key={p.id} className="rounded-2xl bg-[#F5F7FB] p-4 ring-1 ring-slate-200/70">
                  <p className="line-clamp-2 text-sm text-slate-700">{p.content}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-slate-500">{p.authorName} · {new Date(p.createdAt).toLocaleString("fr-FR")}</p>
                    <button onClick={async () => { await deletePostAction(p.id); refresh(); }} className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Supprimer</button>
                  </div>
                </div>
              ))}
              {props.posts.length === 0 && <p className="text-sm text-slate-500">Aucune publication.</p>}
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="font-extrabold text-[#0B1F3A]">Ressources</h3>
            <div className="mt-4 space-y-3">
              {props.resources.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[#F5F7FB] px-4 py-3 ring-1 ring-slate-200/70">
                  <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{r.title}</p><p className="text-xs text-slate-500">par {r.authorName}</p></div>
                  <button onClick={async () => { await deleteResourceAction(r.id); refresh(); }} className="flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Supprimer</button>
                </div>
              ))}
              {props.resources.length === 0 && <p className="text-sm text-slate-500">Aucune ressource.</p>}
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="font-extrabold text-[#0B1F3A]">Groupes d'études</h3>
            <div className="mt-4 space-y-3">
              {props.groups.map((g) => (
                <div key={g.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[#F5F7FB] px-4 py-3 ring-1 ring-slate-200/70">
                  <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{g.name}</p><p className="text-xs text-slate-500">{g.memberCount} membre(s)</p></div>
                  <button onClick={async () => { await deleteGroupAction(g.id); refresh(); }} className="flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Supprimer</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "signalements" && (
        <div className="mt-6 space-y-3">
          {props.reports.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
              <Flag className="h-5 w-5 text-red-500" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#0B1F3A]">{r.targetType} — {r.reason}</p>
                <p className="text-xs text-slate-500">Signalé par {r.reporterName} · {new Date(r.createdAt).toLocaleString("fr-FR")} · Statut : {r.status}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={async () => { await resolveReportAction(r.id, "traite"); refresh(); }} className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200"><Check className="h-3.5 w-3.5" /> Traiter</button>
                <button onClick={async () => { await resolveReportAction(r.id, "rejete"); refresh(); }} className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 ring-1 ring-slate-200"><X className="h-3.5 w-3.5" /> Rejeter</button>
              </div>
            </div>
          ))}
          {props.reports.length === 0 && <p className="text-sm text-slate-500">Aucun signalement.</p>}
        </div>
      )}

      {tab === "offres" && (
        <div className="mt-6 space-y-3">
          {props.offers.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#0B1F3A]">{o.title}</p>
                <p className="text-xs text-slate-500">{o.kind === "stage" ? "Stage" : "Emploi"} · {o.company} · {o.city} · Statut : {o.status}</p>
              </div>
              <button onClick={async () => { await setOfferStatusAction(o.kind, o.id, o.status === "ouverte" ? "cloture" : "ouverte"); refresh(); }} className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 ring-1 ring-blue-200">
                {o.status === "ouverte" ? "Clôturer" : "Rouvrir"}
              </button>
            </div>
          ))}
          {props.offers.length === 0 && <p className="text-sm text-slate-500">Aucune offre.</p>}
        </div>
      )}

      {tab === "candidatures" && (
        <div className="mt-6 space-y-3">
          {props.applications.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#0B1F3A]">{a.applicantName}</p>
                <p className="text-xs text-slate-500">{a.offerType} · {new Date(a.createdAt).toLocaleString("fr-FR")} · {a.hasCv ? "CV joint" : "Sans CV"} · Statut : {a.status}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={async () => { await reviewApplicationAction(a.id, "acceptee"); refresh(); }} className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">Accepter</button>
                <button onClick={async () => { await reviewApplicationAction(a.id, "refusee"); refresh(); }} className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 ring-1 ring-red-200">Refuser</button>
                <button onClick={async () => { await reviewApplicationAction(a.id, "en_attente"); refresh(); }} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 ring-1 ring-slate-200">En attente</button>
              </div>
            </div>
          ))}
          {props.applications.length === 0 && <p className="text-sm text-slate-500">Aucune candidature pour le moment.</p>}
        </div>
      )}

      {tab === "annonces" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form onSubmit={announcementForm.handleSubmit} className="h-fit space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="flex items-center gap-2 font-extrabold text-[#0B1F3A]"><Megaphone className="h-5 w-5 text-blue-600" /> Publier une annonce</h3>
            {announcementForm.state?.error && <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="h-4 w-4" /> {announcementForm.state.error}</p>}
            {announcementForm.state?.ok && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"><Check className="h-4 w-4" /> {announcementForm.state.message}</p>}
            <div><label className="text-sm font-semibold text-slate-700">Titre *</label><input name="title" required className={`${inputCls} mt-1.5`} /></div>
            <div><label className="text-sm font-semibold text-slate-700">Contenu *</label><textarea name="content" required rows={4} className={`${inputCls} mt-1.5`} /></div>
            <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" name="pinned" className="h-4 w-4 accent-blue-600" /> Épingler cette annonce</label>
            <button disabled={announcementForm.pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">{announcementForm.pending && <Loader2 className="h-4 w-4 animate-spin" />} Publier et notifier tout le monde</button>
          </form>
          <form onSubmit={notifyForm.handleSubmit} className="h-fit space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="flex items-center gap-2 font-extrabold text-[#0B1F3A]"><BellRing className="h-5 w-5 text-blue-600" /> Notification générale</h3>
            {notifyForm.state?.error && <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="h-4 w-4" /> {notifyForm.state.error}</p>}
            {notifyForm.state?.ok && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"><Check className="h-4 w-4" /> {notifyForm.state.message}</p>}
            <div><label className="text-sm font-semibold text-slate-700">Titre *</label><input name="title" required className={`${inputCls} mt-1.5`} /></div>
            <div><label className="text-sm font-semibold text-slate-700">Message *</label><textarea name="message" required rows={3} className={`${inputCls} mt-1.5`} /></div>
            <button disabled={notifyForm.pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] py-3 text-sm font-bold text-white transition hover:bg-[#122c52] disabled:opacity-60">{notifyForm.pending && <Loader2 className="h-4 w-4 animate-spin" />} Envoyer à tous les utilisateurs</button>
          </form>
        </div>
      )}

      {tab === "classes" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form onSubmit={classForm.handleSubmit} className="h-fit space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="flex items-center gap-2 font-extrabold text-[#0B1F3A]"><CalendarDays className="h-5 w-5 text-blue-600" /> Nouvelle classe en direct</h3>
            {classForm.state?.error && <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200"><AlertCircle className="h-4 w-4" /> {classForm.state.error}</p>}
            {classForm.state?.ok && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200"><Check className="h-4 w-4" /> {classForm.state.message}</p>}
            <div><label className="text-sm font-semibold text-slate-700">Titre *</label><input name="title" required className={`${inputCls} mt-1.5`} /></div>
            <div><label className="text-sm font-semibold text-slate-700">Description *</label><textarea name="description" required rows={3} className={`${inputCls} mt-1.5`} /></div>
            <div><label className="text-sm font-semibold text-slate-700">Date et heure *</label><input name="startsAt" type="datetime-local" required className={`${inputCls} mt-1.5`} /></div>
            <div><label className="text-sm font-semibold text-slate-700">Durée (minutes)</label><input name="durationMin" type="number" min={15} defaultValue={60} className={`${inputCls} mt-1.5`} /></div>
            <button disabled={classForm.pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">{classForm.pending && <Loader2 className="h-4 w-4 animate-spin" />} Créer la classe (lien Jitsi)</button>
          </form>
          <div className="space-y-3 lg:col-span-2">
            {props.classes.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                <div className="min-w-0 flex-1"><p className="truncate font-bold text-[#0B1F3A]">{c.title}</p><p className="text-xs text-slate-500">{new Date(c.startsAt).toLocaleString("fr-FR")} · {c.status}</p></div>
                <button onClick={async () => { await deleteClassAction(c.id); refresh(); }} className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Supprimer</button>
              </div>
            ))}
            {props.classes.length === 0 && <p className="text-sm text-slate-500">Aucune classe planifiée.</p>}
          </div>
        </div>
      )}

      <p className="mt-6 flex items-center gap-2 text-xs text-slate-400"><ShieldCheck className="h-4 w-4" /> Espace réservé aux administrateurs. Toutes les actions sont effectuées côté serveur et enregistrées en base de données.</p>
    </div>
  );
}
