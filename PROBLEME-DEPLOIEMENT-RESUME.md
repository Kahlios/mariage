# Résumé du problème de déploiement — site mariage sur o2switch

## Contexte du projet

- **Site de mariage** : frontend React (Vite) + backend Next.js avec Payload CMS
- **Hébergement** : o2switch ( mutualisé, cPanel, Phusion Passenger pour Node.js)
- **Base de données** : PostgreSQL (o2switch)

## Architecture souhaitée

| Composant | URL | Description |
|-----------|-----|-------------|
| **Frontend** | https://r-v-mariage.digibuddy.fr | Site statique (invités, landing) |
| **Backend (API + CMS)** | https://api.r-v-mariage.digibuddy.fr | Node.js, Payload admin à `/admin` |

## Problème actuel

**L’accès à https://api.r-v-mariage.digibuddy.fr/admin provoque :**

```
We're sorry, but something went wrong.
Web application could not be started by the Phusion Passenger(R) application server.
Error ID: 4029599d
```

L’application Node.js (backend) ne démarre pas correctement sous Passenger.

## Ce qui fonctionne

- Frontend déployé et accessible sur https://r-v-mariage.digibuddy.fr
- Application Node.js créée dans cPanel → Setup Node.js App
- Sous-domaine `api.r-v-mariage.digibuddy.fr` configuré
- Base PostgreSQL o2switch créée (utilisateur `mdqx3336_r-v-mariage`)
- Migrations exécutées via `migrations-o2switch.sql` (phpPgAdmin)
- Variables d’environnement définies dans l’app Node.js
- Build backend fait en local, dossier `.next/` uploadé
- `Run NPM Install` exécuté (avec suppression préalable de `node_modules` pour CloudLinux)

## Ce qui a été tenté

1. **Script de démarrage** : `npm run start` → `next start -p ${PORT:-3000}`
2. **Fichier alternatif** : `server.cjs` pour Passenger
3. **Variables d’environnement** : `DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `CORS_ORIGINS`
4. **Règle .htaccess** : `PassengerFriendlyErrorPages on` (pour voir l’erreur réelle) — résultat non connu

## Détails techniques

### Backend (Next.js 15 + Payload CMS 3.79)

- **package.json** : `"start": "next start -p ${PORT:-3000}"`
- **Type** : `"module"` (ESM)
- **Fichiers déployés** : `package.json`, `package-lock.json`, `next.config.mjs`, `src/`, `.next/`, `public/`, `server.cjs`

### Variables d’environnement (à vérifier sur o2switch)

| Variable | Valeur |
|----------|--------|
| `DATABASE_URI` | `postgresql://mdqx3336_r-v-mariage:xxx@localhost:5432/mdqx3336_r-v-mariage.digibuddy.fr` |
| `PAYLOAD_SECRET` | Chaîne secrète |
| `NEXT_PUBLIC_SERVER_URL` | `https://api.r-v-mariage.digibuddy.fr` |
| `CORS_ORIGINS` | `https://r-v-mariage.digibuddy.fr` |

### Contraintes o2switch / CloudLinux

- **node_modules** : géré par l’environnement virtuel Node.js (symlink), ne pas uploader
- **Mémoire** : `payload migrate` a provoqué "Out of memory" (WebAssembly), d’où l’usage de `migrations-o2switch.sql` manuellement
- **Passenger** : utilise la variable `PORT` fournie par l’hébergeur

## Pistes à explorer

1. **Logs** : Consulter les logs Passenger / Node.js dans cPanel (Setup Node.js App) pour l’erreur exacte
2. **Startup** : Tester `server.cjs` comme Application startup file au lieu de "Run script"
3. **Port** : Vérifier que la variable `PORT` est bien définie et que l’app écoute dessus
4. **Base de données** : Confirmer la connexion PostgreSQL depuis le serveur (identifiants, nom de base, host)
5. **Build** : Vérifier que `.next/` est complet et correspond bien à un build réussi

## Fichiers utiles dans le projet

- `DEPLOYMENT-O2SWITCH.md` — Guide de déploiement
- `backend/migrations-o2switch.sql` — Script SQL pour créer les tables
- `backend/server.cjs` — Point d’entrée alternatif pour Passenger
