# M3ALEM-PRO — site vitrine

Site statique HTML/CSS pour présenter les services techniques à Marrakech.

## Pages
- `index.html` : accueil
- `climatisation-marrakech.html`
- `electricien-marrakech.html`
- `plombier-marrakech.html`
- `refrigeration-marrakech.html`
- `electromenager-marrakech.html`
- `videosurveillance-marrakech.html`

## Fichiers techniques
- `style.css` : styles et responsive
- `robots.txt` et `sitemap.xml` : exploration et indexation
- `favicon.svg` : icône du site
- `googlea17d989ba9f0df92.html` : fichier Google de vérification, conservé sans modification

## Publication GitHub Pages
URL configurée : https://samani12.github.io/m3alem-pro-site/
Le dépôt doit publier depuis la branche `main` et le dossier racine (`/`). Si le domaine ou le chemin Pages change, mettre à jour les URL canonical, Open Graph, JSON-LD, `robots.txt` et `sitemap.xml`.

## À vérifier après publication
1. Ouvrir chaque URL et tester téléphone / WhatsApp.
2. Vérifier le fichier de propriété Google Search Console.
3. Soumettre le sitemap dans Search Console.
4. Confirmer que les quartiers cités sont réellement desservis.
5. Ne pas ajouter d'adresse, horaires, tarifs ou avis structurés sans données réelles.

## Espace de gestion M3ALEM-PRO

- [Command Center](https://samani12.github.io/m3alem-pro-site/command-center/) : clients, interventions, suivi financier, export JSON/CSV et synchronisation Firestore.
- [Lead Center](https://samani12.github.io/m3alem-pro-site/leads.html) : prospects, statuts, messages personnalisés et export CSV.
- Les espaces de gestion sont protégés par Firebase Authentication (compte propriétaire avec e-mail vérifié).
- Les collections Firestore `leads`, `clients` et `jobs` sont limitées au compte propriétaire dans `firestore.rules`.
- Le déploiement des règles et la recherche quotidienne nécessitent les secrets GitHub décrits dans [FIREBASE_SECURITY_SETUP.md](FIREBASE_SECURITY_SETUP.md).
- Les messages commerciaux sont préparés comme brouillons : aucun envoi automatique WhatsApp n'est effectué.

## Vérifications automatiques

GitHub Actions vérifie la syntaxe JavaScript, les scripts intégrés des pages de gestion, le JSON des prospects et la configuration Firebase.


## Firebase MCP + AI Agent

- Configuration Codex: [`.codex/config.toml`](.codex/config.toml)
- Installation and safe verification: [`FIREBASE_MCP_SETUP.md`](FIREBASE_MCP_SETUP.md)
- Official Firebase plugin marketplace: [firebase/agent-skills](https://github.com/firebase/agent-skills)

The Firebase MCP server runs in the local Codex environment; GitHub Pages does not host MCP processes. Do not commit secrets or customer/lead exports to this public repository.
