# CareerMatch AI — Interface React

Prérequis Node.js 22.12 ou plus récent sur la branche 22, npm et le backend démarré.

```powershell
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run dev
```

Ouvrir http://localhost:5173. Si le backend utilise un autre port, renseigner `VITE_API_URL` dans `.env`, avec le suffixe `/api/v1`, puis redémarrer Vite. Le backend doit autoriser l’origine utilisée par Vite.

```powershell
npm.cmd run build
```

Le dossier `dist` contient le résultat de la compilation.

## Test du navigateur

Le test d’erreurs du générateur installe des réponses HTTP fictives. Il vérifie les refus de consentement, de quota, de réponse invalide, d’Ollama indisponible et de délai dépassé. Pour chaque cas, il vérifie que le brouillon reste modifiable et que le bouton redevient disponible.

```powershell
npm.cmd install --no-save --package-lock=false playwright
npx.cmd playwright install chromium
npm.cmd run build
node test/cv-ai-errors.mjs
```

Une installation Playwright existante peut être sélectionnée avec `PLAYWRIGHT_MODULE`. Pour utiliser Edge déjà installé, régler `PLAYWRIGHT_CHANNEL=msedge`. Le test utilise le port local 5190.
