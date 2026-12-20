# Déploiement — Faucon Web (`faucon-client`)

**Tout push sur `main` est déployé automatiquement en production** par
`.github/workflows/deploy-production.yml`.

- Production : <https://faucon.77.216.226.166.sslip.io:8443>
- Workflow : GitHub Actions → SSH (`faucon@77.216.226.166`) →
  `/home/faucon/scripts/deploy-client.sh` → `git reset --hard origin/main`,
  `npm ci`, `npm run build`, `pm2 reload faucon-web`, puis smoke check HTTP 200.
- Secrets requis : `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`.
- Logs : `pm2 logs faucon-web` et `/home/faucon/deploy-client.log` sur le VPS.

Variables de production (fichier `/home/faucon/faucon-client/.env`, non
versionné) :

```env
NEXT_PUBLIC_API_URL=https://faucon.77.216.226.166.sslip.io:8443/api
NEXT_PUBLIC_SOCKET_URL=https://faucon.77.216.226.166.sslip.io:8443
```

Rollback : `git revert <sha>` + push sur `main`. La documentation complète de
l'infrastructure est dans `../DEPLOIEMENT.md` du dossier projet.
