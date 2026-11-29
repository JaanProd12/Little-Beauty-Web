# Little Beauty · Sitio web

Sitio informativo de **Little Beauty**, empresa de maquillaje infantil.

- Navegación por secciones a pantalla completa (sin scroll): Inicio, Nosotros, Misión y Visión, Organigrama.
- Se navega con el menú, los puntos laterales, la rueda del ratón, las flechas del teclado o deslizando en el celular.
- Colores tomados del logotipo: crema `#fdf6e6`, rosa `#fc67c3` y gris carbón `#3a3839`.
- HTML, CSS y JavaScript sin dependencias, en la carpeta `public/`.

## Publicación en Cloudflare Workers

Sitio en línea: https://littlebeauty.jesusalbertoarangonunez091.workers.dev

El Worker `littlebeauty` (`src/worker.js`) sirve los archivos de `public/`, que
`scripts/build-worker.mjs` empaqueta en `src/site.js` antes de cada publicación.

```bash
npm install
npx wrangler login      # o define CLOUDFLARE_API_TOKEN
npm run deploy          # empaqueta public/ y publica el worker "littlebeauty"
```

Vista local: `npm run dev` (http://localhost:8787).
