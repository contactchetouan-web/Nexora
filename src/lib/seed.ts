import { db } from "@/db";
import {
  announcements,
  categories,
  comments,
  internships,
  jobOffers,
  lessons,
  modules,
  onlineClasses,
  posts,
  programs,
  quizQuestions,
  quizzes,
  resources,
  studyGroups,
  users,
} from "@/db/schema";
import { hashPassword } from "./auth";
import { eq } from "drizzle-orm";

const g = globalThis as typeof globalThis & { __nexoraSeeded?: boolean };

function txtToBase64(text: string): string {
  return Buffer.from(text, "utf-8").toString("base64");
}

export async function ensureSeeded(): Promise<void> {
  if (g.__nexoraSeeded) return;
  g.__nexoraSeeded = true;
  try {
    const existing = await db.select({ id: categories.id }).from(categories).limit(1);
    if (existing.length > 0) return;
  } catch {
    return;
  }

  const [adminHash, demoHash, trainerHash] = await Promise.all([
    hashPassword(process.env.ADMIN_PASSWORD ?? "NexoraAdmin2026!"),
    hashPassword("Nexora2026!"),
    hashPassword("Nexora2026!"),
  ]);

  const [admin] = await db
    .insert(users)
    .values({
      email: "200205070@ofppt-edu.ma",
      passwordHash: adminHash,
      fullName: "Administrateur NEXORA",
      role: "admin",
      city: "Casablanca",
      institution: "NEXORA",
      bio: "Administrateur de la plateforme NEXORA.",
    })
    .returning();

  const [apprenant] = await db
    .insert(users)
    .values({
      email: "demo@nexora.ma",
      passwordHash: demoHash,
      fullName: "Yasmine Belkacem",
      role: "apprenant",
      city: "Rabat",
      institution: "Université Mohammed V",
      specialty: "Informatique",
      bio: "Apprenante passionnée de développement web et de data.",
      skills: "HTML, CSS, Excel, Python",
    })
    .returning();

  const [trainer1] = await db
    .insert(users)
    .values({
      email: "karim.benali@nexora.ma",
      passwordHash: trainerHash,
      fullName: "Karim Benali",
      role: "formateur",
      city: "Casablanca",
      institution: "NEXORA Academy",
      specialty: "Développement web",
      bio: "Développeur full-stack et formateur depuis 8 ans.",
      skills: "JavaScript, React, Node.js, SQL",
    })
    .returning();

  const [trainer2] = await db
    .insert(users)
    .values({
      email: "sara.elfassi@nexora.ma",
      passwordHash: trainerHash,
      fullName: "Sara El Fassi",
      role: "formateur",
      city: "Marrakech",
      institution: "NEXORA Academy",
      specialty: "Data & BI",
      bio: "Data analyst et consultante Power BI.",
      skills: "Power BI, Excel, SQL, Python",
    })
    .returning();

  const [trainer3] = await db
    .insert(users)
    .values({
      email: "yassine.amrani@nexora.ma",
      passwordHash: trainerHash,
      fullName: "Yassine Amrani",
      role: "formateur",
      city: "Agadir",
      institution: "NEXORA Academy",
      specialty: "Réseaux & Cybersécurité",
      bio: "Expert réseaux certifié, passionné de cybersécurité.",
      skills: "Réseaux, Linux, Sécurité",
    })
    .returning();

  const catDefs = [
    { name: "Informatique", slug: "informatique", icon: "monitor", description: "Fondamentaux, systèmes, réseaux et maintenance." },
    { name: "Bureautique", slug: "bureautique", icon: "briefcase", description: "Word, Excel, PowerPoint et productivité bureautique." },
    { name: "Data & Business Intelligence", slug: "data-bi", icon: "bar-chart", description: "Analyse de données, SQL, Power BI et visualisation." },
    { name: "Design & Création digitale", slug: "design", icon: "palette", description: "Canva, design graphique et création de contenu." },
    { name: "Programmation & Technologie", slug: "programmation", icon: "code", description: "Web, Python, JavaScript et intelligence artificielle." },
  ];
  const catRows: { id: string; slug: string }[] = [];
  for (const c of catDefs) {
    const [row] = await db.insert(categories).values(c).returning();
    catRows.push({ id: row.id, slug: row.slug });
  }
  const cat = (slug: string) => catRows.find((c) => c.slug === slug)!.id;

  type SeedProgram = {
    slug: string;
    title: string;
    category: string;
    trainer: string;
    level: "debutant" | "intermediaire" | "avance";
    hours: string;
    price: string;
    isFree: boolean;
    description: string;
    objectives: string;
    image: string;
    mods: { title: string; lessons: { title: string; type: "video" | "document" | "texte" | "exercice"; minutes: number; free: boolean; content: string }[] }[];
    quiz?: { title: string; questions: { q: string; options: string[]; answer: number }[] };
  };

  const programDefs: SeedProgram[] = [
    {
      slug: "fondements-informatique",
      title: "Fondements de l'informatique",
      category: "informatique",
      trainer: trainer1.id,
      level: "debutant",
      hours: "8",
      price: "0",
      isFree: true,
      description: "Découvrez les bases essentielles de l'ordinateur : matériel, logiciels, fichiers et usages quotidiens. La formation idéale pour bien démarrer dans le monde digital.",
      objectives: "Identifier les composants d'un ordinateur • Maîtriser la gestion des fichiers et dossiers • Comprendre les systèmes d'exploitation • Utiliser efficacement les outils numériques du quotidien",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
      mods: [
        { title: "L'ordinateur et ses composants", lessons: [
          { title: "Introduction : qu'est-ce qu'un ordinateur ?", type: "video", minutes: 18, free: true, content: "Vue d'ensemble du matériel et des logiciels." },
          { title: "Le processeur, la mémoire et le stockage", type: "video", minutes: 22, free: true, content: "CPU, RAM, disques durs et SSD expliqués simplement." },
          { title: "Périphériques et connectique", type: "texte", minutes: 12, free: false, content: "Clavier, souris, écrans, USB, HDMI, Wi-Fi..." },
        ]},
        { title: "Gestion des fichiers et premiers pas", lessons: [
          { title: "Créer, renommer et organiser vos fichiers", type: "video", minutes: 16, free: true, content: "Dossiers, extensions, recherche de fichiers." },
          { title: "Internet, navigateurs et messagerie", type: "document", minutes: 20, free: false, content: "Recherche efficace, onglets, gestion de l'e-mail." },
          { title: "Exercice pratique : organiser son poste de travail", type: "exercice", minutes: 25, free: false, content: "Mettez en pratique l'organisation de vos fichiers et dossiers." },
        ]},
      ],
      quiz: { title: "Quiz : Fondements de l'informatique", questions: [
        { q: "Que signifie la RAM ?", options: ["Réseau de machines", "Mémoire vive de l'ordinateur", "Carte réseau modulaire", "Répertoire d'applications"], answer: 1 },
        { q: "Quel périphérique sert à afficher les informations ?", options: ["L'imprimante", "Le clavier", "L'écran", "La webcam"], answer: 2 },
        { q: "Quel est l'extension d'un fichier texte ?", options: [".exe", ".txt", ".png", ".mp3"], answer: 1 },
        { q: "Que fait un système d'exploitation ?", options: ["Il gère le matériel et les applications", "Il fait la cuisine", "Il protège contre les virus uniquement", "Il crée des fichiers Word"], answer: 0 },
      ]},
    },
    {
      slug: "windows-pour-tous",
      title: "Systèmes d'exploitation Windows",
      category: "informatique",
      trainer: trainer3.id,
      level: "debutant",
      hours: "12",
      price: "0",
      isFree: true,
      description: "Apprenez à utiliser Windows 10 et 11 comme un professionnel : interface, fichiers, paramètres, sécurité et dépannage courant.",
      objectives: "Naviguer aisément dans Windows • Gérer les fichiers et l'explorateur • Configurer les paramètres essentiels • Sécuriser son poste de travail",
      image: "https://images.unsplash.com/photo-1624573686951-10bdb7f0d54b?w=1200&q=80",
      mods: [
        { title: "Prise en main de Windows", lessons: [
          { title: "Le bureau, la barre des tâches et le menu Démarrer", type: "video", minutes: 20, free: true, content: "Personnalisation et navigation de base." },
          { title: "L'Explorateur de fichiers", type: "video", minutes: 18, free: true, content: "Recherches, favoris, affichages et options." },
          { title: "Applications et Paramètres", type: "texte", minutes: 15, free: false, content: "Installer, mettre à jour et désinstaller des logiciels." },
        ]},
        { title: "Productivité et sécurité", lessons: [
          { title: "Comptes d'utilisateur et permissions", type: "video", minutes: 22, free: false, content: "Gérer plusieurs utilisateurs en toute sécurité." },
          { title: "Sauvegardes et récupération du système", type: "document", minutes: 20, free: false, content: "Historique des fichiers et points de restauration." },
          { title: "Quiz pratique Windows", type: "exercice", minutes: 15, free: false, content: "Validez vos acquis sur l'environnement Windows." },
        ]},
      ],
    },
    {
      slug: "reseaux-informatiques",
      title: "Réseaux informatiques : les fondamentaux",
      category: "informatique",
      trainer: trainer3.id,
      level: "intermediaire",
      hours: "20",
      price: "249",
      isFree: false,
      description: "Maîtrisez les principes des réseaux : modèles OSI, adressage IP, sous-réseaux, Wi-Fi, DHCP et DNS. Une base solide pour toute carrière IT.",
      objectives: "Comprendre le modèle OSI • Configurer une adresse IP • Calculer des sous-réseaux • Diagnostiquer les pannes réseau",
      image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&q=80",
      mods: [
        { title: "Bases des réseaux", lessons: [
          { title: "Qu'est-ce qu'un réseau ?", type: "video", minutes: 24, free: true, content: "LAN, WAN, topologies et équipements." },
          { title: "Le modèle OSI en pratique", type: "video", minutes: 30, free: true, content: "Les 7 couches expliquées avec des exemples concrets." },
          { title: "Adressage IP et sous-réseaux", type: "exercice", minutes: 35, free: false, content: "IPv4, masques, calculs de sous-réseaux pas à pas." },
        ]},
        { title: "Services réseau", lessons: [
          { title: "DHCP, DNS et passerelle", type: "video", minutes: 28, free: false, content: "Comment les adresses et les noms de domaine fonctionnent." },
          { title: "Wi-Fi : normes et sécurisation", type: "document", minutes: 20, free: false, content: "WPA2/WPA3, canaux et bonnes pratiques." },
        ]},
      ],
    },
    {
      slug: "cybersecurite-essentiels",
      title: "Cybersécurité : les essentiels",
      category: "informatique",
      trainer: trainer3.id,
      level: "avance",
      hours: "16",
      price: "299",
      isFree: false,
      description: "Protégez vos données et vos systèmes : menaces, phishing, mots de passe, chiffrement, bonnes pratiques et réponse aux incidents.",
      objectives: "Identifier les menaces courantes • Sécuriser les accès et les mots de passe • Mettre en place des réflexes de sécurité • Comprendre la réponse à incident",
      image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80",
      mods: [
        { title: "Menaces et attaques", lessons: [
          { title: "Phishing, ransomware et malwares", type: "video", minutes: 25, free: true, content: "Reconnaître et éviter les attaques les plus fréquentes." },
          { title: "Ingénierie sociale", type: "texte", minutes: 15, free: false, content: "Les techniques de manipulation des utilisateurs." },
        ]},
        { title: "Protection et bonnes pratiques", lessons: [
          { title: "Mots de passe, MFA et gestion des accès", type: "video", minutes: 22, free: false, content: "Authentification forte et politiques de mots de passe." },
          { title: "Chiffrement et sauvegarde 3-2-1", type: "document", minutes: 18, free: false, content: "Protéger et restaurer vos données." },
        ]},
      ],
    },
    {
      slug: "excel-professionnel",
      title: "Microsoft Excel : du débutant à l'autonome",
      category: "bureautique",
      trainer: trainer2.id,
      level: "debutant",
      hours: "18",
      price: "0",
      isFree: true,
      description: "La formation complète pour maîtriser Excel : formules, tableaux, graphiques, fonctions avancées et mise en forme professionnelle.",
      objectives: "Créer et formater des classeurs • Utiliser les formules essentielles • Analyser des données avec les tableaux croisés dynamiques • Automatiser avec les fonctions avancées",
      image: "https://images.unsplash.com/photo-1543286386-713bdd548da4?w=1200&q=80",
      mods: [
        { title: "Prise en main", lessons: [
          { title: "Interface et navigation", type: "video", minutes: 16, free: true, content: "Ruban, formules, zones et vues." },
          { title: "Saisie et mise en forme", type: "video", minutes: 20, free: true, content: "Formats de nombres, couleurs et styles conditionnels." },
        ]},
        { title: "Formules et analyse", lessons: [
          { title: "Formules essentielles : SOMME, SI, ET, OU", type: "video", minutes: 28, free: false, content: "Les fonctions qui changent votre productivité." },
          { title: "RECHERCHEV et indexation", type: "exercice", minutes: 30, free: false, content: "Trouver et croiser des données dans vos tableaux." },
          { title: "Tableaux croisés dynamiques", type: "video", minutes: 32, free: false, content: "Résumer des milliers de lignes en quelques clics." },
        ]},
      ],
      quiz: { title: "Quiz : Excel professionnel", questions: [
        { q: "Quelle fonction additionne des valeurs ?", options: ["MOYENNE", "SOMME", "NB", "MAX"], answer: 1 },
        { q: "La touche pour valider une formule est :", options: ["Entrée", "Espace", "Suppr", "F1"], answer: 0 },
        { q: "RECHERCHEV recherche une valeur dans :", options: ["Un graphique", "La première colonne d'une plage", "La barre de titre", "Un commentaire"], answer: 1 },
        { q: "Un tableau croisé dynamique sert à :", options: ["Imprimer", "Résumer et analyser des données", "Envoyer un e-mail", "Protéger un fichier"], answer: 1 },
      ]},
    },
    {
      slug: "power-bi-bid",
      title: "Power BI : Business Intelligence",
      category: "data-bi",
      trainer: trainer2.id,
      level: "intermediaire",
      hours: "24",
      price: "349",
      isFree: false,
      description: "Construisez des tableaux de bord interactifs avec Power BI : import de données, modélisation, DAX et publication.",
      objectives: "Importer et transformer des données • Modéliser vos données • Créer des rapports interactifs • Maîtriser les bases de DAX",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80",
      mods: [
        { title: "Démarrer avec Power BI", lessons: [
          { title: "Vue d'ensemble et environnement", type: "video", minutes: 22, free: true, content: "Power Query, modélisation et visualisation." },
          { title: "Importer et nettoyer vos données", type: "video", minutes: 30, free: true, content: "Connexions, transformations et nettoyages." },
        ]},
        { title: "Rapports et DAX", lessons: [
          { title: "Visualisations efficaces", type: "video", minutes: 28, free: false, content: "Graphiques, cartes et indicateurs KPI." },
          { title: "DAX : mesures et calculs", type: "exercice", minutes: 34, free: false, content: "CALCULATE, filtre contextuel et bonnes pratiques." },
        ]},
      ],
    },
    {
      slug: "sql-bases-de-donnees",
      title: "SQL : bases de données relationnelles",
      category: "data-bi",
      trainer: trainer1.id,
      level: "intermediaire",
      hours: "20",
      price: "299",
      isFree: false,
      description: "Apprenez à interroger des bases de données avec SQL : SELECT, jointures, agrégations, sous-requêtes et conception relationnelle.",
      objectives: "Écrire des requêtes SELECT efficaces • Maîtriser les jointures • Utiliser les agrégations et GROUP BY • Concevoir un schéma relationnel",
      image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=1200&q=80",
      mods: [
        { title: "Les fondamentaux SQL", lessons: [
          { title: "Tables, lignes et colonnes", type: "video", minutes: 20, free: true, content: "Le modèle relationnel en clair." },
          { title: "SELECT, WHERE et ORDER BY", type: "exercice", minutes: 28, free: true, content: "Vos premières requêtes pas à pas." },
        ]},
        { title: "Jointures et agrégations", lessons: [
          { title: "INNER JOIN, LEFT JOIN", type: "video", minutes: 30, free: false, content: "Combiner plusieurs tables sans erreurs." },
          { title: "GROUP BY et HAVING", type: "video", minutes: 26, free: false, content: "Statistiques et regroupements." },
        ]},
      ],
      quiz: { title: "Quiz : SQL", questions: [
        { q: "Quelle instruction permet de lire des données ?", options: ["INSERT", "SELECT", "DELETE", "UPDATE"], answer: 1 },
        { q: "Pour filtrer les lignes, on utilise :", options: ["HAVING", "WHERE", "JOIN", "GROUP"], answer: 1 },
        { q: "La jointure qui garde toutes les lignes de la table de gauche est :", options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"], answer: 1 },
        { q: "GROUP BY sert à :", options: ["Trier", "Regrouper pour agréger", "Supprimer", "Créer une table"], answer: 1 },
      ]},
    },
    {
      slug: "html-css-developpeur",
      title: "HTML & CSS : créez votre premier site web",
      category: "programmation",
      trainer: trainer1.id,
      level: "debutant",
      hours: "22",
      price: "0",
      isFree: true,
      description: "De zéro à un site web complet : structure HTML5, mise en forme CSS3, Flexbox, Grid et responsive design.",
      objectives: "Structurer une page avec HTML5 • Styliser avec CSS3 • Maîtriser Flexbox et Grid • Créer des sites adaptés mobile",
      image: "https://images.unsplash.com/photo-1547658719-da2b51169166?w=1200&q=80",
      mods: [
        { title: "HTML5", lessons: [
          { title: "Première page HTML", type: "video", minutes: 18, free: true, content: "Balises, titres, paragraphes et liens." },
          { title: "Formulaires et images", type: "video", minutes: 24, free: true, content: "Inputs, boutons, accessibilité." },
        ]},
        { title: "CSS3 et responsive", lessons: [
          { title: "Sélecteurs, couleurs et typographie", type: "video", minutes: 26, free: false, content: "Les bases de la mise en forme." },
          { title: "Flexbox et Grid", type: "exercice", minutes: 34, free: false, content: "Des layouts modernes sans douleur." },
          { title: "Responsive design", type: "video", minutes: 24, free: false, content: "Media queries et mobile-first." },
        ]},
      ],
    },
    {
      slug: "python-debutants",
      title: "Python pour débutants",
      category: "programmation",
      trainer: trainer1.id,
      level: "debutant",
      hours: "26",
      price: "0",
      isFree: true,
      description: "Découvrez la programmation avec Python : variables, conditions, boucles, fonctions et premiers projets.",
      objectives: "Écrire des scripts Python • Comprendre les variables et les types • Utiliser conditions et boucles • Créer des fonctions réutilisables",
      image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=1200&q=80",
      mods: [
        { title: "Premiers pas", lessons: [
          { title: "Installer Python et écrire son premier programme", type: "video", minutes: 20, free: true, content: "Environnement, print et commentaires." },
          { title: "Variables et types de données", type: "video", minutes: 22, free: true, content: "Nombres, chaînes, booléens." },
        ]},
        { title: "Logique de programmation", lessons: [
          { title: "Conditions if / elif / else", type: "exercice", minutes: 26, free: false, content: "Prendre des décisions dans vos programmes." },
          { title: "Boucles for et while", type: "video", minutes: 28, free: false, content: "Répéter efficacement les tâches." },
          { title: "Fonctions et modules", type: "video", minutes: 30, free: false, content: "Organiser votre code en fonctions." },
        ]},
      ],
      quiz: { title: "Quiz : Python pour débutants", questions: [
        { q: "Comment affiche-t-on du texte en Python ?", options: ["echo()", "print()", "console.log()", "display()"], answer: 1 },
        { q: "Quel mot-clé sert à une boucle sur une séquence ?", options: ["repeat", "loop", "for", "whilex"], answer: 2 },
        { q: "Un booléen peut valoir :", options: ["0 et 1 uniquement", "True ou False", "yes ou no", "oui ou non"], answer: 1 },
        { q: "Pour définir une fonction, on utilise :", options: ["function", "def", "func", "define"], answer: 1 },
      ]},
    },
    {
      slug: "javascript-moderne",
      title: "JavaScript moderne (ES6+)",
      category: "programmation",
      trainer: trainer1.id,
      level: "intermediaire",
      hours: "28",
      price: "299",
      isFree: false,
      description: "Modernisez vos compétences JavaScript : variables, fonctions fléchées, promesses, async/await et manipulation du DOM.",
      objectives: "Maîtriser la syntaxe ES6+ • Travailler avec les promesses et async/await • Manipuler le DOM • Structurer un projet JS propre",
      image: "https://images.unsplash.com/photo-1577468181878-f5d5b3d33a95?w=1200&q=80",
      mods: [
        { title: "JavaScript moderne", lessons: [
          { title: "let, const et fonctions fléchées", type: "video", minutes: 24, free: true, content: "La syntaxe qui change tout." },
          { title: "Tableaux et objets avancés", type: "video", minutes: 28, free: true, content: "map, filter, reduce et destructuration." },
        ]},
        { title: "Asynchrone et DOM", lessons: [
          { title: "Promesses et async/await", type: "exercice", minutes: 32, free: false, content: "Gérer le code asynchrone sans douleur." },
          { title: "Manipulation du DOM et événements", type: "video", minutes: 30, free: false, content: "Créer des pages interactives." },
        ]},
      ],
    },
    {
      slug: "canva-design-graphique",
      title: "Canva : design graphique express",
      category: "design",
      trainer: trainer2.id,
      level: "debutant",
      hours: "10",
      price: "0",
      isFree: true,
      description: "Créez des visuels professionnels sans compétence technique : affiches, publications réseaux sociaux, présentations et CV.",
      objectives: "Naviguer dans Canva • Personnaliser les modèles • Créer des publications pour les réseaux sociaux • Exporter et partager vos créations",
      image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&q=80",
      mods: [
        { title: "Découvrir Canva", lessons: [
          { title: "Interface et modèles", type: "video", minutes: 16, free: true, content: "Premier projet en 5 minutes." },
          { title: "Texte, images et couleurs", type: "video", minutes: 20, free: true, content: "Composer un visuel équilibré." },
        ]},
        { title: "Créations professionnelles", lessons: [
          { title: "Publications pour les réseaux sociaux", type: "exercice", minutes: 22, free: false, content: "Instagram, LinkedIn, Facebook..." },
          { title: "Présentations et CV", type: "document", minutes: 18, free: false, content: "Des documents soignés et percutants." },
        ]},
      ],
    },
    {
      slug: "linux-pour-debutants",
      title: "Linux pour débutants",
      category: "informatique",
      trainer: trainer3.id,
      level: "debutant",
      hours: "14",
      price: "199",
      isFree: false,
      description: "Découvrez Linux et la ligne de commande : fichiers, permissions, processus et distribution Ubuntu.",
      objectives: "Naviguer en ligne de commande • Gérer les fichiers et permissions • Installer des logiciels • Comprendre le fonctionnement de Linux",
      image: "https://images.unsplash.com/photo-1629654297299-c8506221ca7d?w=1200&q=80",
      mods: [
        { title: "Introduction à Linux", lessons: [
          { title: "Pourquoi Linux ?", type: "video", minutes: 18, free: true, content: "Histoire, distributions et cas d'usage." },
          { title: "Le terminal : vos premiers pas", type: "video", minutes: 24, free: true, content: "cd, ls, pwd, cat et plus encore." },
        ]},
        { title: "Commandes essentielles", lessons: [
          { title: "Fichiers, dossiers et permissions", type: "exercice", minutes: 26, free: false, content: "chmod, chown et gestion des accès." },
          { title: "Processus et recherche", type: "video", minutes: 22, free: false, content: "ps, top, grep et find." },
        ]},
      ],
    },
    {
      slug: "word-powerpoint-pro",
      title: "Word & PowerPoint : productivité professionnelle",
      category: "bureautique",
      trainer: trainer2.id,
      level: "debutant",
      hours: "12",
      price: "0",
      isFree: true,
      description: "Rédigez des documents soignés et des présentations impactantes avec Word et PowerPoint : styles, mise en page, transitions et collaboration.",
      objectives: "Structurer un document Word professionnel • Utiliser les styles et sommaires • Créer des présentations PowerPoint soignées • Collaborer en ligne",
      image: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=1200&q=80",
      mods: [
        { title: "Microsoft Word", lessons: [
          { title: "Documents professionnels et styles", type: "video", minutes: 22, free: true, content: "Titres, sommaire automatique, en-têtes." },
          { title: "Tableaux et mise en page", type: "video", minutes: 20, free: true, content: "Colonnes, marges et impression." },
        ]},
        { title: "Microsoft PowerPoint", lessons: [
          { title: "Diapositives impactantes", type: "video", minutes: 24, free: false, content: "Modèles, images et graphiques." },
          { title: "Animations et transitions", type: "document", minutes: 18, free: false, content: "Des présentations fluides et professionnelles." },
        ]},
      ],
    },
  ];

  for (const p of programDefs) {
    const [program] = await db.insert(programs).values({
      categoryId: cat(p.category),
      trainerId: p.trainer,
      title: p.title,
      slug: p.slug,
      description: p.description,
      objectives: p.objectives,
      level: p.level,
      durationHours: p.hours,
      price: p.price,
      isFree: p.isFree,
      imageUrl: p.image,
      status: "publique",
    }).returning();
    let pos = 0;
    for (const m of p.mods) {
      const [mod] = await db.insert(modules).values({ programId: program.id, title: m.title, position: pos++ }).returning();
      let lpos = 0;
      for (const l of m.lessons) {
        await db.insert(lessons).values({
          moduleId: mod.id,
          title: l.title,
          type: l.type,
          content: l.content,
          durationMin: l.minutes,
          position: lpos++,
          freePreview: l.free,
        });
      }
    }
    if (p.quiz) {
      const [quiz] = await db.insert(quizzes).values({ programId: program.id, title: p.quiz.title }).returning();
      for (const [i, q] of p.quiz.questions.entries()) {
        await db.insert(quizQuestions).values({ quizId: quiz.id, question: q.q, options: q.options, answer: q.answer, position: i });
      }
    }
  }

  const sampleText = (title: string, body: string) =>
    txtToBase64(`${title}\n\n${body}\n\nDocument généré par la plateforme NEXORA — Learn. Connect. Grow.`);

  const resourceDefs = [
    { title: "Guide Excel : 30 formules essentielles", desc: "Une fiche de référence complète des formules Excel les plus utilisées au quotidien.", cat: "Bureautique", spec: "Bureautique", body: "Formules essentielles : SOMME, MOYENNE, NB, MAX, MIN, SI, ET, OU, RECHERCHEV, INDEX/RECHERCHE, TEXTE, DATE..." },
    { title: "Cours : introduction à Python", desc: "Support de cours complet : variables, boucles, fonctions et premiers exercices.", cat: "Programmation", spec: "Développement", body: "Python : installation, syntaxe, variables, conditions, boucles, fonctions, fichiers et projets guidés." },
    { title: "Résumé : modèle OSI et TCP/IP", desc: "Résumé visuel des 7 couches du modèle OSI avec exemples d'adressage IP.", cat: "Informatique", spec: "Réseaux", body: "Couche 7 Application, 6 Présentation, 5 Session, 4 Transport (TCP/UDP), 3 Réseau (IP), 2 Liaison, 1 Physique." },
    { title: "Exercices corrigés : SQL", desc: "15 requêtes SQL corrigées pour maîtriser SELECT, jointures et agrégations.", cat: "Data & BI", spec: "Data", body: "Exercices : SELECT, WHERE, ORDER BY, GROUP BY, HAVING, INNER JOIN, LEFT JOIN, sous-requêtes." },
    { title: "Checklist cybersécurité pour les PME", desc: "Les mesures de sécurité prioritaires à appliquer dans une petite entreprise.", cat: "Informatique", spec: "Cybersécurité", body: "Mots de passe, MFA, sauvegardes 3-2-1, mises à jour, sensibilisation des employés, politiques d'accès." },
  ];
  for (const r of resourceDefs) {
    await db.insert(resources).values({
      title: r.title,
      description: r.desc,
      category: r.cat,
      specialty: r.spec,
      authorId: trainer1.id,
      fileName: `${r.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`,
      fileType: "text/plain",
      fileSize: 1200,
      fileData: sampleText(r.title, r.body),
    });
  }

  const groupDefs = [
    { name: "Python : entraide débutants", desc: "Un groupe bienveillant pour apprendre Python ensemble : exercices, entraide et défis hebdomadaires.", spec: "Développement", level: "debutant" as const },
    { name: "Data & Power BI Pro", desc: "Analystes et passionnés de BI : partage de tableaux de bord, astuces DAX et retours d'expérience.", spec: "Data & BI", level: "intermediaire" as const },
    { name: "Excel & bureautique efficace", desc: "Astuces Excel, gabarits et bonnes pratiques bureautiques pour gagner du temps au travail.", spec: "Bureautique", level: "debutant" as const },
    { name: "Réseaux & cybersécurité", desc: "Discussion technique sur les réseaux, la sécurité et la préparation aux certifications.", spec: "Réseaux & Sécurité", level: "avance" as const },
  ];
  for (const [i, gd] of groupDefs.entries()) {
    const creator = i % 2 === 0 ? trainer1.id : trainer2.id;
    await db.insert(studyGroups).values({ name: gd.name, description: gd.desc, specialty: gd.spec, level: gd.level, creatorId: creator });
  }

  const postDefs = [
    { userId: apprenant.id, spec: "Développement", content: "Je viens de terminer ma première page HTML/CSS ! Merci à la formation NEXORA, les exercices sont très bien guidés. Quelqu'un a des conseils pour passer à JavaScript ?" },
    { userId: trainer2.id, spec: "Data & BI", content: "Astuce Power BI : utilisez des mesures DAX plutôt que des colonnes calculées pour garder vos rapports rapides et maintenables. Posez vos questions en commentaire !" },
    { userId: trainer3.id, spec: "Cybersécurité", content: "Le phishing reste la première cause de compromission. Formez-vous, activez la double authentification et vérifiez toujours l'adresse de l'expéditeur." },
    { userId: apprenant.id, spec: "Bureautique", content: "Les tableaux croisés dynamiques ont complètement changé ma façon de travailler avec Excel. J'ai enfin automatisé mon rapport mensuel !" },
  ];
  const postIds: string[] = [];
  for (const p of postDefs) {
    const [row] = await db.insert(posts).values({ userId: p.userId, content: p.content, specialty: p.spec }).returning();
    postIds.push(row.id);
  }
  await db.insert(comments).values([
    { postId: postIds[0], userId: trainer1.id, content: "Bravo ! Pour JavaScript, commencez par les bases du DOM puis passez aux promesses. Bonne continuation !" },
    { postId: postIds[1], userId: apprenant.id, content: "Merci pour l'astuce, je vais refondre mon modèle de données ce week-end." },
    { postId: postIds[3], userId: trainer2.id, content: "Excellent ! N'oubliez pas les filtres et les champs calculés pour aller plus loin." },
  ]);

  const now = Date.now();
  const classDefs = [
    { title: "Live : Les bases de Python — atelier interactif", desc: "Session en direct avec Karim Benali : questions/réponses, démonstration et exercices guidés.", trainer: trainer1.id, days: 1, hour: 18 },
    { title: "Atelier Power BI : créer votre premier tableau de bord", desc: "Avec Sara El Fassi : import de données, visualisation et bonnes pratiques.", trainer: trainer2.id, days: 3, hour: 17 },
    { title: "Sécurité réseau : démonstration et bonnes pratiques", desc: "Yassine Amrani décrypte les attaques courantes et les défenses essentielles.", trainer: trainer3.id, days: 5, hour: 19 },
  ];
  for (const c of classDefs) {
    const starts = new Date(now + c.days * 24 * 60 * 60 * 1000);
    starts.setHours(c.hour, 0, 0, 0);
    await db.insert(onlineClasses).values({
      title: c.title,
      description: c.desc,
      trainerId: c.trainer,
      startsAt: starts,
      durationMin: 60,
      meetingUrl: `https://meet.jit.si/NEXORA-${c.trainer.slice(0, 6).toUpperCase()}-${c.days * 7 + c.hour}`,
      status: "planifiee",
    });
  }

  const deadline = new Date(now + 30 * 24 * 60 * 60 * 1000);
  await db.insert(internships).values([
    { title: "Stage développeur web (HTML/CSS/JS)", company: "WebTech Solutions", city: "Casablanca", description: "Stage de 3 mois pour développer des interfaces web modernes. Encadrement assuré par une équipe expérimentée.", skills: "HTML, CSS, JavaScript, Git", duration: "3 mois", deadline, createdBy: admin.id },
    { title: "Stage data analyst", company: "DataMorocco", city: "Rabat", description: "Analyse de données clients et création de rapports Excel et Power BI pour nos équipes commerciales.", skills: "Excel avancé, Power BI, SQL", duration: "4 mois", deadline, createdBy: admin.id },
    { title: "Stage support informatique", company: "TechServices.ma", city: "Marrakech", description: "Assistance aux utilisateurs, maintenance du parc informatique et gestion des tickets.", skills: "Windows, Réseaux, Service client", duration: "2 mois", deadline, createdBy: admin.id },
  ]);
  await db.insert(jobOffers).values([
    { title: "Développeur Front-End React", company: "WebTech Solutions", city: "Casablanca", contractType: "CDI", description: "Développement d'applications React pour nos clients internationaux. Travail hybride possible.", skills: "React, TypeScript, Tailwind CSS", salary: "12 000 - 16 000 MAD", deadline, createdBy: admin.id },
    { title: "Analyste BI Power BI", company: "DataMorocco", city: "Rabat", contractType: "CDI", description: "Conception de tableaux de bord décisionnels et modélisation de données pour nos clients.", skills: "Power BI, DAX, SQL", salary: "10 000 - 14 000 MAD", deadline, createdBy: admin.id },
    { title: "Technicien réseau junior", company: "TechServices.ma", city: "Agadir", contractType: "CDD", description: "Installation et maintenance d'infrastructures réseau pour des clients entreprises.", skills: "Réseaux, Cisco, Linux", salary: "7 000 - 9 000 MAD", deadline, createdBy: admin.id },
  ]);

  await db.insert(announcements).values([
    { title: "Bienvenue sur NEXORA !", content: "Découvrez plus de 12 formations gratuites et accompagnées, des classes en direct chaque semaine et une communauté d'apprenants active. Commencez dès aujourd'hui !", authorId: admin.id, pinned: true },
    { title: "Nouvelle formation : SQL — bases de données", content: "Notre nouvelle formation SQL est disponible avec exercices corrigés et quiz. Inscrivez-vous dès maintenant.", authorId: admin.id, pinned: false },
    { title: "Classes en direct chaque semaine", content: "Rejoignez nos sessions interactives avec les formateurs NEXORA et posez toutes vos questions en direct.", authorId: admin.id, pinned: false },
  ]);

  // Make sure the admin query above is not unused in strict mode
  void eq;
}
