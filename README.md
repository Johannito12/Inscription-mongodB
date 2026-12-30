# Formulaire avec MongoDB Atlas

Application déployée sur Vercel : https://inscription-mongod-b.vercel.app/

## Configuration

Définir `MONGO_URI` dans les variables d’environnement de l’application. Ne pas publier
le fichier `.env` ni l’URI contenant les identifiants. Le modèle est disponible dans
`.env.example`.

Le serveur local attend une connexion MongoDB valide avant d’ouvrir le port HTTP. Sur
Vercel, la connexion est établie à la réception d’une inscription et réutilisée entre les
invocations chaudes. Si l’erreur mentionne `querySrv` et `ECONNREFUSED`, le résolveur DNS
utilisé par Node refuse la requête SRV Atlas. Vérifier le DNS configuré sur la machine ou
essayer un autre réseau. Dans Vercel, vérifier que `MONGO_URI` est définie dans les
variables du projet et que l’accès réseau au cluster Atlas est autorisé. La résolution
doit fonctionner depuis l’environnement où tourne Node ; remplacer arbitrairement l’URI
`mongodb+srv://` par une URI assemblée à la main n’est pas une correction fiable.

## CI/CD sur Vercel

Le workflow GitHub Actions `.github/workflows/ci-cd.yml` vérifie la syntaxe du serveur
sur chaque pull request et chaque push sur `main`. Le push sur `main` déclenche le
déploiement en production après validation, si le projet Vercel est configuré. Ajouter
les éléments suivants dans les paramètres du dépôt GitHub :

1. Le secret `VERCEL_TOKEN`, avec un token Vercel autorisé à déployer.
2. Les variables `VERCEL_ORG_ID` et `VERCEL_PROJECT_ID`, récupérées dans les paramètres
   du projet Vercel ou dans `.vercel/project.json` après liaison locale du projet.
3. La variable `MONGO_URI` dans les paramètres du projet Vercel.

Sans `VERCEL_PROJECT_ID`, la validation continue de s’exécuter mais le déploiement est
ignoré. Les identifiants et secrets ne doivent jamais être ajoutés au dépôt.
