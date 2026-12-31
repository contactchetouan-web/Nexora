import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "NEXORA — Learn. Connect. Grow.",
  description:
    "NEXORA est une plateforme d'apprentissage et de communauté professionnelle : formations digitales, classes en direct, groupes d'études, ressources et opportunités de carrière.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  let user = null;
  try {
    await ensureSeeded();
    user = await getSessionUser();
  } catch {
    user = null;
  }
  return (
    <html lang="fr">
      <body className="bg-[#F5F7FB] text-slate-900 antialiased">
        <Navbar user={user} />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
