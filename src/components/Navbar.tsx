"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap, Menu, X, Search, LayoutDashboard, User, LogOut, Bell,
  BookOpen, Users, Video, FolderOpen, Briefcase, Megaphone, ShieldCheck,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";

const NAV = [
  { href: "/formations", label: "Formations", icon: BookOpen },
  { href: "/ressources", label: "Ressources", icon: FolderOpen },
  { href: "/groupes", label: "Groupes", icon: Users },
  { href: "/classes", label: "Classes en direct", icon: Video },
  { href: "/communaute", label: "Communauté", icon: Megaphone },
  { href: "/emplois", label: "Emplois & Stages", icon: Briefcase },
];

export default function Navbar({ user }: { user: SafeUser | null }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/recherche?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-[#0B1F3A]">NEXORA</span>
            <span className="block text-[10px] font-semibold tracking-[0.18em] text-blue-600">LEARN · CONNECT · GROW</span>
          </span>
        </Link>

        <form onSubmit={submitSearch} className="mx-auto hidden max-w-md flex-1 items-center md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher une formation, une ressource…"
              className="w-full rounded-full border border-slate-200 bg-[#F5F7FB] py-2 pl-9 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </form>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.slice(0, 3).map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user ? (
            <>
              <Link href="/notifications" aria-label="Notifications" className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100">
                <Bell className="h-5 w-5" />
              </Link>
              <Link href="/dashboard" className="hidden items-center gap-2 rounded-full bg-[#0B1F3A] py-1.5 pl-1.5 pr-3 text-sm font-semibold text-white transition hover:bg-[#122c52] sm:flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500 text-xs font-bold">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
                {user.fullName.split(" ")[0]}
              </Link>
              <button onClick={() => logoutAction()} className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-red-50 hover:text-red-600" title="Se déconnecter">
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-[#0B1F3A] transition hover:bg-blue-50 sm:block">
                Connexion
              </Link>
              <Link href="/register" className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
                S'inscrire
              </Link>
            </>
          )}
          <button onClick={() => setOpen(!open)} className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 lg:hidden" aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={submitSearch} className="relative mb-3 md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="w-full rounded-full border border-slate-200 bg-[#F5F7FB] py-2 pl-9 pr-4 text-sm outline-none focus:border-blue-500" />
          </form>
          <div className="flex flex-col">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-800 hover:bg-blue-50">
                <item.icon className="h-4 w-4 text-blue-600" /> {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-800 hover:bg-blue-50"><LayoutDashboard className="h-4 w-4 text-blue-600" /> Tableau de bord</Link>
                <Link href="/profil" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-800 hover:bg-blue-50"><User className="h-4 w-4 text-blue-600" /> Mon profil</Link>
                {user.role === "admin" && (
                  <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-800 hover:bg-blue-50"><ShieldCheck className="h-4 w-4 text-blue-600" /> Administration</Link>
                )}
              </>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="mt-2 rounded-xl bg-blue-600 px-3 py-3 text-center text-sm font-semibold text-white">Se connecter</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
