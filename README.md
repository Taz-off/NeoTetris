# NEO TETRIS Mobile

Copie de travail mobile-first de Neon Stack.

## Contenu

- Interface de jeu mobile style Neo Tetris.
- Grille tactile : gauche, droite et soft drop par glissement.
- Boutons visibles : ROTATE et DROP.
- Page PARAMETRES plein ecran.
- Sauvegarde locale des reglages et du record.
- Manifest + service worker pour installation mobile et cache hors ligne.

## Lancer en local

```bash
node serve-static.mjs
```

Puis ouvrez `http://127.0.0.1:8094/`.

Le service worker fonctionne via HTTP/HTTPS. En ouvrant directement `index.html`, le jeu reste jouable, mais l'installation PWA et le cache hors ligne dependent du navigateur.
