# Le Trésor du Désert

Jeu multijoueur pour apprendre la théorie des jeux (stratégie, gain, dominance, Nash pur et mixte, Pareto).

## Lancer le jeu
1. Installe Node.js (version 18 ou plus) : https://nodejs.org
2. Dans ce dossier :
   ```
   npm install
   npm start
   ```
3. Ouvre http://localhost:3000

## Jouer avec des amis
- **Même Wi-Fi** : trouve l’adresse IP de ton ordinateur (Windows : `ipconfig`) et donne http://TON_IP:3000 à tes amis.
- **Via Internet** : héberge le dossier sur un service Node.js (Render, Railway, Fly.io…) avec la commande de démarrage `node server.js`, ou utilise un tunnel (ngrok, Cloudflare Tunnel).

## Joueurs virtuels avec IA (optionnel, gratuit possible)
Sans configuration, les joueurs virtuels utilisent des phrases écrites à l’avance. Pour des discussions plus naturelles, branche une IA.
Crée un fichier nommé `.env` à côté de `server.js` (ou définis les variables dans le terminal) :

**Groq (gratuit, sans carte bancaire)** : crée une clé sur console.groq.com/keys, puis
```
AI_PROVIDER=groq
AI_API_KEY=ta_cle
```
**OpenRouter (modèles gratuits se terminant par :free)** : clé sur openrouter.ai/keys
```
AI_PROVIDER=openrouter
AI_API_KEY=ta_cle
```
**Ollama (gratuit, sur ton propre PC, sans Internet ni clé)** : installe Ollama, télécharge un modèle (`ollama pull llama3.2`), puis
```
AI_PROVIDER=ollama
```
**N’importe quel service compatible OpenAI** : `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`.
**Anthropic** : seulement `AI_API_KEY` (sans `AI_PROVIDER`).
Tu peux toujours changer de modèle avec `AI_MODEL` si celui par défaut n’existe plus.

## Structure
- `server.js` : serveur HTTP + WebSocket, données enregistrées dans `data.json`
- `public/index.html` : page
- `public/css/style.css` : styles (Tailwind est chargé depuis Internet)
- `public/js/shim.js` : connexion au serveur
- `public/js/game.js` : profils, amis, chambres, phases du jeu
- `public/js/features.js` : arabe, sons, minuteur, joueurs virtuels, partie rapide, défi Nash
- `public/js/bots.js` : discours des virtuels, rôles changeants, questions variées
- `public/js/ai.js` : messages des virtuels générés par IA

## Limites
Pas de mot de passe : chaque navigateur reçoit un identifiant enregistré localement. Le chef de la chambre doit rester connecté (c’est son navigateur qui fait avancer les phases et jouer les virtuels).
