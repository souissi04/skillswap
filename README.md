# SkillSwap

**Application mobile d'échange de compétences.**
Chaque utilisateur indique ce qu'il sait **enseigner** et ce qu'il veut **apprendre**. L'application propose des profils compatibles, permet de discuter, d'organiser un échange, puis de s'évaluer.

> Exemple : Rayen propose son aide en programmation, Ahmed lui propose en retour une initiation à Photoshop.

Projet étudiant réalisé avec **React Native (Expo)** et **Django REST Framework**.

---

## Fonctionnalités

| Module | Description |
|---|---|
| **Profil** | Inscription, connexion (JWT), modification du profil, session conservée sur le téléphone |
| **Compétences** | Ajouter des compétences à enseigner / à apprendre, avec catégorie et niveau (débutant, intermédiaire, avancé). Création de nouvelles compétences |
| **Recherche et matching** | Recherche par mot-clé (nom ou catégorie), badge « Compatible », suggestions de profils (échange mutuel) |
| **Messagerie** | Liste des conversations, chat avec rafraîchissement automatique (toutes les 4 secondes) |
| **Échanges** | Demander, accepter, refuser et terminer un échange. Historique filtrable par statut |
| **Évaluations** | Note de 1 à 5 étoiles + commentaire sur un échange terminé, une seule fois par personne. Avis reçus et note moyenne |

### Définition du matching

Deux utilisateurs A et B sont **compatibles** si :

- A enseigne une compétence que B veut apprendre,
- **et** B enseigne une compétence que A veut apprendre.

### Cycle de vie d'un échange

```
en_attente --(receveur accepte)--> accepte --(terminer)--> termine
    |
    +--(receveur refuse)--> refuse
```

Seul un échange **terminé** peut être évalué.

---

## Technologies

| Partie | Outils |
|---|---|
| Mobile | React Native, Expo, React Navigation, Axios, AsyncStorage |
| Backend | Python, Django, Django REST Framework, SimpleJWT, django-cors-headers |
| Base de données | SQLite (développement) |
| Outils | Visual Studio Code, Git / GitHub, Postman, Expo Go |

---

## Architecture

```
┌─────────────────────┐    HTTP / JSON     ┌────────────────────────┐
│  Application mobile │  (token JWT dans   │  API Django REST       │
│  React Native/Expo  │ ─────────────────► │  Framework             │
│                     │  l'en-tête         │                        │
│  écrans, formulaires│  Authorization)    │  authentification,     │
│  navigation         │ ◄───────────────── │  recherche, matching   │
└─────────────────────┘                    └───────────┬────────────┘
                                                       │
                                                ┌──────▼──────┐
                                                │   SQLite    │
                                                └─────────────┘
```

### Structure du projet

```
skillswap/
├── backend/
│   ├── config/        # settings, urls, tests automatiques
│   ├── users/         # modèle User, inscription, profil
│   ├── skills/        # catégories, compétences, recherche, matching
│   ├── exchanges/     # échanges et évaluations
│   ├── chat/          # messages et conversations
│   └── manage.py
└── mobile/
    └── skillswap-app/
        ├── App.js
        └── src/
            ├── api.js, config.js, AuthContext.js, theme.js, dates.js
            ├── components/   # UI, ProfilCard, Badges
            └── screens/      # Login, Register, Recherche, Chat, Echanges...
```

### Modèles de données

`User` (avec `bio`) · `Categorie` · `Competence` · `UtilisateurCompetence` (type + niveau) · `Echange` · `Evaluation` · `Message`

---

## Installation

### Prérequis

- Python 3.11 ou plus
- Node.js (version LTS)
- Git
- L'application **Expo Go** sur le téléphone
- Le PC et le téléphone sur le **même réseau Wi-Fi**

### 1) Récupérer le projet

```bash
git clone https://github.com/souissi04/skillswap.git
cd skillswap
```

### 2) Backend (Django)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
```

Lancer le serveur en acceptant les connexions du téléphone :

```bash
python manage.py runserver 0.0.0.0:8000
```

L'interface d'administration est disponible sur `http://127.0.0.1:8000/admin` (compte superuser).

**Données de départ :** l'API permet de lister les catégories mais pas d'en créer. Ajoutez-en depuis `/admin` (section *Categories*), par exemple : Programmation, Design, Langues, Musique, Sport, Cuisine, Bureautique.

### 3) Mobile (Expo)

Trouver l'adresse IP du PC (`ipconfig`, ligne « Adresse IPv4 »), puis la renseigner dans `mobile/skillswap-app/src/config.js` :

```js
export const API_URL = 'http://192.168.1.15:8000/api';   // remplacer par votre IP
```

Puis :

```bash
cd mobile/skillswap-app
npm install
npx expo start
```

Scanner le QR code avec Expo Go. Si le Wi-Fi bloque la connexion : `npx expo start --tunnel`.

> L'adresse IP change quand on change de réseau : il faut alors modifier `config.js`.

---

## API REST

Toutes les routes (sauf `register` et `login`) nécessitent l'en-tête `Authorization: Bearer <token>`.

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/register/` | Inscription |
| POST | `/api/login/` | Connexion (retourne les tokens JWT) |
| POST | `/api/token/refresh/` | Renouveler le token |
| GET, PUT, PATCH | `/api/profile/` | Voir / modifier son profil |
| GET | `/api/categories/` | Liste des catégories |
| GET, POST | `/api/skills/` | Compétences (filtre `?categorie=id`) |
| GET, POST | `/api/my-skills/` | Mes compétences |
| PATCH, DELETE | `/api/my-skills/<id>/` | Modifier / supprimer |
| GET | `/api/search/?q=` | Chercher des profils qui enseignent une compétence |
| GET | `/api/matches/` | Suggestions de profils compatibles |
| GET, POST | `/api/messages/` | Messages (filtre `?avec=<id>`) |
| GET | `/api/conversations/` | Liste des conversations |
| GET, POST | `/api/exchanges/` | Historique (filtre `?statut=`) / demander un échange |
| GET | `/api/exchanges/<id>/` | Détail d'un échange |
| POST | `/api/exchanges/<id>/accepter/` | Accepter (receveur seulement) |
| POST | `/api/exchanges/<id>/refuser/` | Refuser (receveur seulement) |
| POST | `/api/exchanges/<id>/terminer/` | Marquer comme terminé |
| GET, POST | `/api/evaluations/` | Avis reçus / noter un échange terminé |

### Règles de sécurité

- L'utilisateur est toujours pris depuis le token : personne ne peut agir au nom d'un autre.
- Chacun ne voit que **ses** compétences, **ses** messages et **ses** échanges.
- Le mot de passe est haché et n'est jamais renvoyé par l'API.

---

## Tests

Tests automatiques du backend (base de données temporaire, les vraies données ne sont pas touchées) :

```bash
cd backend
python manage.py test -v 2
```

Ils couvrent : inscription, connexion JWT, profil, accès refusé sans token, recherche, matching, messagerie, cycle complet d'un échange, évaluations (échange terminé, une seule note, note entre 1 et 5) et historique filtré.

---

## Limites et améliorations possibles

- Les messages sont rafraîchis par interrogation régulière (polling) ; des WebSockets (Django Channels) donneraient du temps réel.
- Pas encore de notifications push.
- Le token d'accès dure 1 jour ; le renouvellement automatique par le token `refresh` n'est pas implémenté côté mobile.
- SQLite en développement ; passage à PostgreSQL prévu pour la production.
- `CORS_ALLOW_ALL_ORIGINS` et `ALLOWED_HOSTS = ['*']` sont réservés au développement.

---

## Auteur

Projet étudiant réalisé par **ahmed souissi & rayen lounis**.
