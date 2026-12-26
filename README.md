# Palabra del día

Web mínima instalable como PWA que muestra cada día una palabra del castellano con su definición y ejemplos, obtenue de la API no oficial de la RAE (rae-api.com) y guardada en el navegador. Proyecto de aprendizaje por fases: app estática, tests E2E con Playwright, pruebas de API con Bruno y CI.

## Fase 1: ver la página

1. Abre esta carpeta en VS Code.
2. Inicia Live Server sirviendo la **raíz del repo**.
3. Abre `public/index.html` (por ejemplo, `http://127.0.0.1:5500/public/index.html`).

La primera carga del día consulta `https://rae-api.com/api/random` y después `https://rae-api.com/api/words/{palabra}`. El resultado se guarda en `localStorage` y se reutiliza durante ese día sin más llamadas a la API. Si la API no está disponible, usa `data/words.json` como respaldo (al azar y sin guardar en la caché de la RAE).

## Instalar como app

La PWA necesita HTTPS; en local también funciona con `localhost`.

- **Android (Chrome):** abre el menú y elige **Instalar aplicación**.
- **iPhone (Safari):** pulsa **Compartir** y después **Añadir a pantalla de inicio**.

La primera visita necesita conexión para que el service worker guarde la interfaz, los iconos y `data/words.json`. Después puedes abrir la app sin conexión: mostrará la palabra RAE guardada ese día o, si no existe, una palabra del respaldo local.

## Publicar en GitHub Pages

1. Sube la rama `main` a GitHub.
2. En el repositorio, abre **Settings → Pages → Build and deployment**.
3. En **Source**, elige **Deploy from a branch**.
4. Selecciona la rama **`main`** y la carpeta **`/ (root)`**, y pulsa **Save**.

La URL será `https://mikethrandir.github.io/palabra-del-dia/`. El `index.html` de la raíz redirige a `public/index.html`, por lo que no hacen falta Actions ni un proceso de compilación. GitHub Pages proporciona el HTTPS necesario para el service worker.

## Estructura

- `AGENTS.md`: reglas de trabajo para el agente.
- `index.html`: redirección de la portada a `public/index.html`.
- `data/words.json`: palabras de respaldo con definición, ejemplos y categoría.
- `public/`: HTML, CSS y JS sin frameworks, manifiesto, service worker e iconos.
- `public/gato-lector.svg`: ilustración original usada para generar los iconos.
- `docs/backlog.md`: ideas para después de las fases acordadas.

Las fases y los comandos están en `AGENTS.md`.
