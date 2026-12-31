export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B1F3A]">Politique de confidentialité</h1>
      <p className="mt-2 text-sm text-slate-500">Dernière mise à jour : {new Date().toLocaleDateString("fr-FR")}</p>
      <div className="mt-8 space-y-6 leading-relaxed text-slate-700">
        <section><h2 className="font-bold text-[#0B1F3A]">1. Données collectées</h2><p>NEXORA collecte uniquement les informations nécessaires au fonctionnement de la plateforme : nom, adresse e-mail, ville, établissement, spécialité, compétences et biographie, ainsi que les fichiers que vous choisissez de partager.</p></section>
        <section><h2 className="font-bold text-[#0B1F3A]">2. Utilisation des données</h2><p>Vos données servent à personnaliser votre expérience, suivre votre progression, vous notifier des activités pertinentes et vous proposer des opportunités adaptées à votre profil.</p></section>
        <section><h2 className="font-bold text-[#0B1F3A]">3. Sécurité</h2><p>Les mots de passe sont stockés uniquement sous forme hachée. Les sessions sont gérées par des cookies sécurisés et les accès sont contrôlés côté serveur.</p></section>
        <section><h2 className="font-bold text-[#0B1F3A]">4. Vos droits</h2><p>Vous pouvez consulter, modifier ou demander la suppression de vos informations depuis votre profil ou en contactant contact@nexora.ma.</p></section>
      </div>
    </div>
  );
}
