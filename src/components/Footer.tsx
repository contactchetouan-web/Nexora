import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#0B1F3A] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold text-white">NEXORA</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed">
            Learn. Connect. Grow. La plateforme d&apos;apprentissage et de communauté professionnelle pour les étudiants, les apprenants et les professionnels.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-white">Plateforme</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/formations" className="hover:text-blue-400">Formations digitales</Link></li>
            <li><Link href="/classes" className="hover:text-blue-400">Classes en direct</Link></li>
            <li><Link href="/groupes" className="hover:text-blue-400">Groupes d&apos;études</Link></li>
            <li><Link href="/ressources" className="hover:text-blue-400">Bibliothèque de ressources</Link></li>
            <li><Link href="/emplois" className="hover:text-blue-400">Stages &amp; emplois</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-white">Communauté</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/communaute" className="hover:text-blue-400">Forum de discussion</Link></li>
            <li><Link href="/register" className="hover:text-blue-400">Créer un compte</Link></li>
            <li><Link href="/login" className="hover:text-blue-400">Se connecter</Link></li>
            <li><Link href="/dashboard" className="hover:text-blue-400">Mon tableau de bord</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-blue-400" /> contact@nexora.ma</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-blue-400" /> +212 6 00 00 00 00</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-blue-400" /> Casablanca, Maroc</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} NEXORA. Tous droits réservés.</p>
          <div className="flex gap-5">
            <Link href="/confidentialite" className="hover:text-blue-400">Politique de confidentialité</Link>
            <Link href="/conditions" className="hover:text-blue-400">Conditions d&apos;utilisation</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
