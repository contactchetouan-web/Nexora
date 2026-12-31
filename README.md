# NEXORA — Learn. Connect. Grow.

Plateforme d'apprentissage et de communauté professionnelle : formations digitales,
classes en direct, groupes d'études, ressources pédagogiques, forum communautaire
et opportunités de stages et d'emplois.

## Fonctionnalités implémentées

- **Page d'accueil publique** (française) : héros, catégories, formations à la une,
  fonctionnement, témoignages, formateurs, annonces et appel à l'action.
- **Authentification réelle** : inscription (apprenant / formateur), connexion,
  déconnexion, « se souvenir de moi », réinitialisation de mot de passe par lien
  signé à expiration, sessions httpOnly sécurisées, mots de passe hachés (bcrypt).
- **Tableau de bord personnalisé** : progression, formations recommandées,
  dernières publications, ressources récentes, classes à venir, groupes et annonces.
- **Catalogue de formations** : recherche, filtres par catégorie / niveau / prix,
  page de détail (objectifs, modules, leçons, formateur, inscription).
- **LMS** : espace « Mes formations », lecteur de leçons, suivi de progression
  persistant, quiz avec score et seuil de réussite (60 %), certificats
  générés à 100 % et imprimables.
- **Groupes d'études** : création, recherche par spécialité et niveau, adhésion,
  gestion des membres et rôles.
- **Classes en ligne** : calendrier, inscription, lien de réunion réel
  (Jitsi public, sans clé requise).
- **Ressources** : téléversement de fichiers (stockés en base, téléchargement
  via `/api/telecharger`), URL externes, recherche et filtres.
- **Communauté** : publications, commentaires, likes, signalements modérés.
- **Emplois & stages** : recherche par ville et type, candidature avec lettre de
  motivation et CV téléversé, suivi des statuts par l'administration.
- **Profils professionnels** : biographie, ville, établissement, spécialité,
  compétences et intérêts.
- **Administration** (réservée au rôle `admin`) : statistiques, gestion des
  utilisateurs (activation, suspension, rôles), création de formations et de
  classes, modération des publications et des signalements, gestion des offres,
  examen des candidatures, annonces et notifications générales.

## Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | `200205070@ofppt-edu.ma` | `NexoraAdmin2026!` (modifiable via `ADMIN_PASSWORD`) |
| Apprenant | `demo@nexora.ma` | `Nexora2026!` |
| Formateur | `karim.benali@nexora.ma` | `Nexora2026!` |

Les données initiales (catégories, 13 formations complètes avec modules, leçons
et quiz, ressources, groupes, publications, classes, offres, annonces) sont
insérées automatiquement au premier démarrage.

## Démarrage

```bash
npm install
npx drizzle-kit push   # crée le schéma PostgreSQL
npm run dev            # http://localhost:3000
```

Variables d'environnement (voir `.env.example`) :

- `DATABASE_URL` : connexion PostgreSQL (obligatoire)
- `ADMIN_PASSWORD` : mot de passe initial de l'administrateur (défaut :
  `NexoraAdmin2026!` — à changer en production)

## Structure du projet

```
src/
  app/            Pages (accueil, formations, LMS, communauté, emplois, admin…)
  app/api/        Routes API (santé, téléchargement de ressources)
  components/    Composants réutilisables (Navbar, cartes, formulaires…)
  db/            Schéma Drizzle (toutes les tables) + client PostgreSQL
  lib/           Authentification, seed, actions serveur (auth, learning,
                 community, offers, admin)
```

## Intégrations nécessitant une configuration externe

- **Paiements** : les formations payantes existent dans l'architecture
  (prix, `isFree`) mais aucun paiement n'est simulé. Brancher un vrai
  prestataire (Stripe, CMI…) avant d'activer la vente.
- **E-mails** : la réinitialisation de mot de passe génère un lien réel ;
  en démonstration il est affiché à l'écran. Configurer un service SMTP
  pour l'envoi automatique.
- **Stockage externe** : les fichiers sont stockés en base de données
  (suffisant pour la démonstration). Pour la production, migrer vers un
  stockage objet (S3, Supabase Storage…) avec politiques d'accès.
- **Messagerie privée** : les notifications et le forum sont fonctionnels ;
  la messagerie privée temps réel pourra être ajoutée via un fournisseur
  de temps réel (Pusher, Supabase Realtime…).
