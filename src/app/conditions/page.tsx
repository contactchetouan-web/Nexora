export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B1F3A]">Conditions d'utilisation</h1>
      <p className="mt-2 text-sm text-slate-500">Dernière mise à jour : {new Date().toLocaleDateString("fr-FR")}</p>
      <div className="mt-8 space-y-6 leading-relaxed text-slate-700">
        <section><h2 className="font-bold text-[#0B1F3A]">1. Objet</h2><p>NEXORA est une plateforme d'apprentissage, de communauté et d'orientation professionnelle. En créant un compte, vous acceptez ces conditions.</p></section>
        <section><h2 className="font-bold text-[#0B1F3A]">2. Comptes utilisateurs</h2><p>Vous êtes responsable de la confidentialité de vos identifiants. Les comptes administrateurs ne peuvent être créés que par l'administration de la plateforme.</p></section>
        <section><h2 className="font-bold text-[#0B1F3A]">3. Contenus publiés</h2><p>Les publications, commentaires et ressources partagés doivent rester respectueux et conformes à la loi. L'administration peut modérer ou supprimer tout contenu inapproprié.</p></section>
        <section><h2 className="font-bold text-[#0B1F3A]">4. Formations payantes</h2><p>Les paiements ne sont acceptés que lorsque le paiement en ligne est officiellement configuré. Les formations marquées « Gratuite » restent accessibles sans paiement.</p></section>
        <section><h2 className="font-bold text-[#0B1F3A]">5. Responsabilité</h2><p>NEXORA fournit les services « en l'état » et s'efforce de maintenir la disponibilité et la sécurité de la plateforme.</p></section>
      </div>
    </div>
  );
}
