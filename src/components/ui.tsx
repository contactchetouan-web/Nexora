import Link from "next/link";
import { Clock, BookOpen, Lock, BadgeCheck, Globe, Users } from "lucide-react";
import type { ReactNode } from "react";

export const LEVEL_LABEL: Record<string, string> = {
  debutant: "Débutant",
  intermediaire: "Intermédiaire",
  avance: "Avancé",
};

export function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}

export function Avatar({ name, size = "h-10 w-10 text-sm" }: { name: string; size?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] font-bold text-white ${size}`}>
      {initials(name)}
    </span>
  );
}

export function Badge({ children, tone = "blue" }: { children: ReactNode; tone?: "blue" | "green" | "amber" | "red" | "gray" }) {
  const tones: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    gray: "bg-slate-100 text-slate-600 ring-slate-200",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${tones[tone]}`}>{children}</span>;
}

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-slate-200 ${className}`}>
      <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export type ProgramCardData = {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: string;
  durationHours: string;
  isFree: boolean;
  price: string;
  imageUrl: string | null;
  categoryName?: string | null;
  trainerName?: string | null;
  enrollmentCount?: number;
  progress?: number | null;
};

export function ProgramCard({ program }: { program: ProgramCardData }) {
  return (
    <Link href={`/formations/${program.slug}`} className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:ring-blue-200">
      <div className="relative h-44 overflow-hidden bg-navy-900">
        {program.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={program.imageUrl} alt={program.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-white/70"><BookOpen className="h-10 w-10" /></div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge tone={program.isFree ? "green" : "amber"}>{program.isFree ? "Gratuite" : `${Number(program.price).toLocaleString("fr-FR")} MAD`}</Badge>
          {program.categoryName && <Badge tone="blue">{program.categoryName}</Badge>}
        </div>
        {program.progress != null && (
          <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/55 px-3 py-2 backdrop-blur">
            <div className="flex items-center justify-between text-xs font-semibold text-white"><span>Ma progression</span><span>{program.progress}%</span></div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-blue-400" style={{ width: `${program.progress}%` }} /></div>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-bold leading-snug text-[#0B1F3A] group-hover:text-blue-700">{program.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{program.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {program.durationHours} h</span>
          <span className="flex items-center gap-1"><BadgeCheck className="h-3.5 w-3.5" /> {LEVEL_LABEL[program.level] ?? program.level}</span>
          {program.enrollmentCount != null && <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {program.enrollmentCount} inscrits</span>}
          {program.trainerName && <span className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> {program.trainerName}</span>}
        </div>
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">Voir la formation <span aria-hidden>→</span></span>
      </div>
    </Link>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">{icon}</div>
      <h3 className="mt-4 font-bold text-[#0B1F3A]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, text, action }: { eyebrow?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">{eyebrow}</p>}
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-3xl">{title}</h2>
        {text && <p className="mt-2 max-w-2xl text-slate-600">{text}</p>}
      </div>
      {action}
    </div>
  );
}
