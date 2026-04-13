# Déploiement sur o2switch

Guide pour déployer le site de mariage (frontend React + backend Payload/Next.js) sur o2switch.

## Vue d'ensemble

| Composant | Technologie | Déploiement o2switch |
|-----------|-------------|----------------------|
| **Frontend** | React + Vite | Fichiers statiques (HTML/CSS/JS) → `public_html` ou sous-dossier |
| **Backend** | Next.js + Payload CMS | Application Node.js via cPanel "Setup Node.js App" |
| **Base de données** | PostgreSQL | **PostgreSQL o2switch** ou Neon/Supabase (gratuit) |

---

## Étape 0 : Base PostgreSQL

o2switch propose PostgreSQL (cPanel → PostgreSQL). Sinon utilisez **Neon** ou **Supabase** (gratuit) :

- **o2switch** : cPanel → PostgreSQL. Exemple :
  - Utilisateur : `mdqx3336_r-v-mariage`
  - Base : `mdqx3336_api.r-v-mariage.digibuddy.fr`
  - URI : `postgresql://mdqx3336_r-v-mariage:MOT_DE_PASSE@localhost:5432/mdqx3336_api.r-v-mariage.digibuddy.fr`
- **Neon/Supabase** : [neon.tech](https://neon.tech) ou [supabase.com](https://supabase.com) → projet gratuit → récupérez l'URI
 l’IP du serveur o2switch)
 → copiez l’URI de connexion, par ex. :

---

## Étape 0 bis : Transférer la base locale vers le serveur (optionnel)

Si vous avez préparé toutes les données en local, vous pouvez les copier vers PostgreSQL o2switch.

Scripts disponibles :

- `scripts/local_to_srv.ps1` : script PowerShell paramétrable.
- `scripts/local_to_srv.cmd` : raccourci Windows prêt à lancer.

Ce que fait le script :

1. Vérifie que `pg_dump` / `pg_restore` sont disponibles.
2. Vérifie l’accès à la base distante via tunnel (`localhost:5433`).
3. Fait un backup de sécurité de la base distante.
4. Exporte la base locale (`mariage-local.dump`).
5. Restaure ce dump vers la base distante (`--clean --if-exists`).

### Lancement (PowerShell)

1. Ouvrir le tunnel SSH dans un terminal dédié (laisser ouvert) :

```powershell
ssh -N -L 5433:127.0.0.1:5432 mdqx3336@wagon.o2switch.net
```

2. Dans un second terminal local :

```powershell
cd "C:\Workspace\Projets Persos\mariage"
.\scripts\local_to_srv.cmd
```

Option sans backup distant (plus rapide) :

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\local_to_srv.ps1" -LocalPassword "admin" -RemotePassword "VOTRE_MDP" -SkipRemoteBackup
```

> Important : lancez `local_to_srv.cmd` depuis Windows PowerShell, pas depuis le shell SSH distant.

---

## Étape 1 : Build du projet en local

Sur votre machine, dans le dossier du projet :

```bash
# Variables à adapter (remplacez par vos URLs de prod)
$env:VITE_API_URL="https://api.r-v-mariage.digibuddy.fr"
# ou sur Mac/Linux :
# export VITE_API_URL="https://api.r-v-mariage.digibuddy.fr"

# Backend
cd backend
npm run build

# Frontend
cd ../frontend
npm run build
```

Avant le build backend, exécutez les migrations (une fois la base PostgreSQL créée) :

```bash
cd backend
npm run migrate
```

Vous obtiendrez :
- `backend/.next/` — build Next.js
- `frontend/dist/` — site statique prêt à déployer

---

## Étape 2 : Déployer le backend (Next.js) sur o2switch

### 2.1 Créer l’application Node.js

1. Connectez-vous au **cPanel** o2switch
2. **Software** → **Setup Node.js App**
3. **Create Application**
4. Choisissez **Node.js 20** (ou 22)
5. **Application root** : `mariage-backend` (ou le dossier que vous utiliserez)
6. **Application URL** : `api` (pour avoir `https://r-v-mariage.digibuddy.fr/api`) ou un sous-domaine dédié `api.r-v-mariage.digibuddy.fr`
7. **Application startup file** : `node_modules/next/dist/bin/next` ou via script (voir ci-dessous)

### 2.2 Envoyer les fichiers backend

Via **File Manager** ou **SFTP** :

1. Créez le dossier de l’app (ex. `mariage-backend`)
2. Uploadez :
   - `package.json`
   - `package-lock.json`
   - `next.config.mjs`
   - Dossier `src/`
   - Dossier `.next/` (résultat du build)
   - Dossier `public/` (s’il existe)

**Ne pas** envoyer : `node_modules` (trop volumineux). On installera sur le serveur.

### 2.3 Variables d’environnement

Dans **Setup Node.js App** → **Edit** votre app → section **Environment Variables** :

| Variable | Valeur |
|----------|--------|
| `DATABASE_URI` | `postgresql://mdqx3336_r-v-mariage:MOT_DE_PASSE@localhost:5432/mdqx3336_api.r-v-mariage.digibuddy.fr` |
| `PAYLOAD_SECRET` | Chaîne aléatoire longue et secrète |
| `NEXT_PUBLIC_SERVER_URL` | `https://api.r-v-mariage.digibuddy.fr` ou votre URL backend |

### 2.4 Commande de démarrage

- **Application startup file** : laissez vide ou mettez `server.js` si vous créez un wrapper.
- **Ou** créez un fichier `start.sh` à la racine du backend :

```bash
#!/bin/bash
cd /home/votrelogin/mariage-backend
npm install --production
npx next start -p $PORT
```

Dans Setup Node.js App, configurez la commande de démarrage pour exécuter ce script (ou `npx next start -p $PORT` directement).

### 2.5 Redémarrer l’app

Dans Setup Node.js App → **Restart**.

---

## Étape 3 : Déployer le frontend (React)

Le frontend est du HTML/CSS/JS statique. Pas besoin de Node.js pour le servir.

### Option A : Même domaine (frontend + backend)

Si le frontend est sur `https://r-v-mariage.digibuddy.fr` et le backend sur `https://r-v-mariage.digibuddy.fr/api` :

1. Créez un proxy ou une règle dans cPanel pour faire pointer `/api` et `/admin` vers le backend Node.js (port configuré dans l’app Node).
2. Uploadez le contenu de `frontend/dist/` dans `public_html/` (le fichier `.htaccess` est déjà inclus via `frontend/public/.htaccess` et copié dans `dist/` au build).

### Option B : Sous-domaine pour l’API (recommandé)

- Frontend : `https://r-v-mariage.digibuddy.fr` → contenu de `frontend/dist/` dans `public_html/`
- Backend : `https://api.r-v-mariage.digibuddy.fr` → application Node.js

1. Créez le sous-domaine `api.r-v-mariage.digibuddy.fr` dans cPanel.
2. Associez ce sous-domaine à l’application Node.js (Setup Node.js App).
3. Build du frontend avec :
   ```bash
   VITE_API_URL=https://api.r-v-mariage.digibuddy.fr npm run build
   ```
4. Uploadez le contenu de `frontend/dist/` dans `public_html/`.
5. Le `.htaccess` est déjà inclus dans `dist/` (défini dans `frontend/public/`).

---

## Étape 4 : CORS (backend)

Ajoutez dans les variables d’environnement du backend :

| Variable | Valeur |
|----------|--------|
| `CORS_ORIGINS` | `https://r-v-mariage.digibuddy.fr,https://www.r-v-mariage.digibuddy.fr` |

(séparez plusieurs domaines par des virgules, sans espaces)

---

## Récapitulatif des variables d’environnement

### Backend (Next.js)

| Variable | Description | Exemple |
|----------|-------------|---------|
| `DATABASE_URI` | URI PostgreSQL | `postgresql://mdqx3336_r-v-mariage:xxx@localhost:5432/mdqx3336_api.r-v-mariage.digibuddy.fr` |
| `PAYLOAD_SECRET` | Secret Payload | Chaîne longue aléatoire |
| `NEXT_PUBLIC_SERVER_URL` | URL publique du backend | `https://api.r-v-mariage.digibuddy.fr` |
| `CORS_ORIGINS` | Domaines frontend autorisés (séparés par des virgules) | `https://r-v-mariage.digibuddy.fr` |

### Frontend (au moment du build)

| Variable | Description | Exemple |
|----------|-------------|---------|
| `VITE_API_URL` | URL de l’API backend | `https://api.r-v-mariage.digibuddy.fr` |

---

## Dépannage

- **Erreur base de données** : Vérifiez l’URI Atlas, le réseau (IP 0.0.0.0/0 ou IP du serveur) et les identifiants.
- **404 sur les routes React** : Vérifiez `.htaccess` et les redirections vers `index.html`.
- **CORS** : Assurez-vous que l’URL du frontend est autorisée dans `payload.config.ts` (et éventuellement via variable d’environnement).
- **Next.js / mémoire** : Si le build plante sur o2switch, lancez le build en local et uploadez uniquement le dossier `.next/`.

---

## Scripts utiles

Ajoutez au `package.json` racine :

```json
{
  "scripts": {
    "build:prod": "cd backend && npm run build && cd ../frontend && npm run build",
    "deploy:backend": "cd backend && npm run build"
  }
}
```

Puis :
```bash
VITE_API_URL=https://api.r-v-mariage.digibuddy.fr npm run build:prod
```
