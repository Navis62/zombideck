---
name: debug
description: "Débogage méthodique de Zombie Deck : cause racine avant tout correctif. À utiliser devant un bug, un test qui échoue, une erreur de typecheck ou de build, un plantage ou un rendu faux sur l'émulateur ou la web app, ou quand l'utilisateur dit « ça marche pas », « c'est cassé », « toujours pas »."
argument-hint: "[symptôme]"
---

# debug

Adapté de [obra/superpowers](https://github.com/obra/superpowers), skill « systematic-debugging » (MIT, voir
`LICENSE`), pour Zombie Deck.

Symptôme : $ARGUMENTS

**Règle : pas de correctif sans cause racine.** Faire disparaître le symptôme n'est pas corriger.

## 1. Cause racine

1. **Lire l'erreur en entier** : pile, fichier, ligne, avertissements compris.
2. **Reproduire à coup sûr**, et noter les étapes exactes. Sans reproduction, on collecte des données, on ne devine pas.
   - Moteur et données : `npm test` (`node --test`, ~1 s) ; isoler un test avec `--test-name-pattern`.
   - Typecheck : `npm run typecheck`. Une clé de traduction absente dans une langue y apparaît aussi.
   - Émulateur : capture `adb exec-out screencap -p`, journaux `adb logcat -d -s ReactNativeJS`, plantages
     `adb logcat -d -b crash`.
   - Web : `npx expo start --web` pour le code ; pour la web app publiée, `npm run build:web` puis l'export
     lui-même. Le service worker n'existe qu'hors `__DEV__`, et l'hébergeur peut servir autre chose que le
     fichier demandé : vérifier le `Content-Type` de la réponse (`curl -D -`), pas seulement le code 200.
3. **Regarder ce qui a changé** : `git diff`, `git log`, un changement de `app.json` ou de dépendance.
4. **Le bug existait-il déjà ?** `git log -S '<texte>'`, ou reproduire sur un commit plus ancien
   (`git stash` d'abord si l'arbre n'est pas propre, puis `git stash pop`). Un bug plus ancien que le travail en
   cours se corrige dans son propre commit.
5. **Sur plusieurs couches** (données `src/data` → moteur `src/game/engine.ts` → sauvegarde `store.tsx` → écran),
   observer une fois ce qui entre et sort de chaque couche avant de modifier quoi que ce soit.
6. **Remonter la mauvaise valeur jusqu'à sa source** et corriger là.

## 2. Comparer

- Chercher dans le dépôt un code semblable qui marche (un autre univers, un autre écran) et lister toutes les
  différences, même petites.
- Une API Expo ou React Native : lire la doc de la version installée (`package.json`, puis
  `https://docs.expo.dev/versions/v<major>.0.0/`) ou le code dans `node_modules`, pas de mémoire.

## 3. Une hypothèse à la fois

- L'énoncer : « je pense que X est la cause, parce que Y ».
- La tester par le plus petit changement, une variable à la fois. Fausse : nouvelle hypothèse, sans empiler les
  correctifs.
- Ne pas comprendre quelque chose, c'est le dire.

## 4. Corriger

1. **D'abord une reproduction qui échoue** : un test dans `src/game/engine.test.ts` si le moteur ou les données
   sont en cause, sinon les étapes exactes sur l'émulateur ou la web app, avec une capture avant.
2. **Un seul correctif**, à la source, sans « tant que j'y suis ».
3. **Une carte mal transcrite** (`src/data/`) : on ne devine pas le bon chiffre, on demande la carte imprimée à
   l'utilisateur ; un id de carte ne change jamais.
4. **Vérifier** : la reproduction passe, puis `/check` en entier. Revoir le rendu sur l'émulateur, et dire ce qui
   reste à voir sur un vrai téléphone ou dans un navigateur.
5. **Après 3 correctifs ratés, s'arrêter.** Chaque correctif qui fait apparaître un problème ailleurs désigne la
   conception, pas un oubli. Expliquer à l'utilisateur ce qu'on a trouvé avant d'en tenter un quatrième.
6. Dire si le correctif part en OTA (JavaScript, textes, cartes, images) ou exige un build store (natif,
   `app.json`) ; ne rien publier.

## Signaux d'alarme

Revenir à l'étape 1 quand on se surprend à :
- écrire « correctif rapide, on verra plus tard » ou « essayons de changer X » ;
- changer plusieurs choses avant de relancer ;
- proposer un correctif avant d'avoir suivi la donnée ;
- tenter « encore un correctif » après deux échecs ;
- contourner le problème par un script ou une rustine au lieu de traiter sa cause.

Même chose quand l'utilisateur dit « toujours pas » : le correctif précédent visait le mauvais endroit.

## Sans cause trouvée

Si la cause est vraiment l'environnement (cache Metro, émulateur, build EAS), noter ce qui a été examiné, puis le
traiter (`npx expo start -c`, relancer l'émulateur) et le dire. La plupart des « pas de cause » sont une enquête
arrêtée trop tôt.
