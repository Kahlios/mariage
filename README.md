# Site de Mariage - QR Code Invités

Application web complète pour un mariage avec accès par QR code unique par invitation.

## Stack technique

- **Frontend** : React, Vite, Material UI, React Query, React Router, axios
- **Backend** : Payload CMS, Next.js, PostgreSQL
- **Stockage images** : Payload Media collection

## Prérequis

- Node.js 20+
- PostgreSQL (local ou fourni par l’hébergeur, ex. o2switch)

## Installation

```bash
# Cloner et installer
npm run install:all

# Ou manuellement :
npm install
cd backend && npm install
cd ../frontend && npm install
```

## Configuration

### Backend

Copier `backend/.env.example` vers `backend/.env` :

```env
PAYLOAD_SECRET=votre-secret-complexe
DATABASE_URI=postgresql://postgres:postgres@localhost:5432/mariage
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
```

Puis créer la base et les tables :

```bash
cd backend
npm run migrate
```

### Frontend

Créer `frontend/.env` (optionnel) :

```env
VITE_API_URL=http://localhost:3000
VITE_APP_URL=http://localhost:5173
```

## Lancement

```bash
# Terminal 1 - Backend (port 3000)
npm run dev:backend

# Terminal 2 - Frontend (port 5173)
npm run dev:frontend
```

- **Frontend** : http://localhost:5173
- **Admin Payload** : http://localhost:3000/admin
- **Admin invités** : http://localhost:5173/admin-secret

## Structure des URLs

Chaque invité a une URL unique :

```
https://site-mariage.com/<userHash>/wizard
```

Exemple : `http://localhost:5173/a8f7k3/wizard`

## Première visite (Wizard)

1. **Save the Date** : image/vidéo + boutons Continuer / Passer
2. **RSVP** : formulaire présence par participant
3. **Infos pratiques** : programme, informations pratiques

## Design

Thème inspiré du faire-part avec :

- **Bleu profond** (#1a365d)
- **Beige papier** (#faf8f5)
- **Doré** (#c9a227)
- **Orange sable** (#c17f59)

Typographie serif élégante (Cormorant Garamond, Source Serif 4).

## Données de test

Créez un premier utilisateur admin dans Payload : http://localhost:3000/admin

Puis ajoutez un invité dans la collection Guests avec :

- name: "Julie & Marc"
- userHash: "demo"
- participants: [{ name: "Julie", attendance: null }, { name: "Marc", attendance: null }]
- allowPlusOne: false
- rsvpCompleted: false

Accédez à : http://localhost:5173/demo

## Améliorations possibles

1. **Génération automatique des QR codes** – déjà implémentée dans l’admin
2. **Timeline interactive du mariage** – à ajouter
3. **Modération des photos** – champ `approved` dans la collection Photos
4. **Authentification admin** – sécuriser le chemin `/admin-secret`
