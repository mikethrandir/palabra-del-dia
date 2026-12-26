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

El nombre del icono es **Palabras**. Si ya la tenías instalada con otro nombre, desinstala y vuelve a instalarla para forzar la actualización. Para salir de la app, usa los controles del sistema; una PWA no ofrece un cierre fiable mediante JavaScript.

## Explorar otras palabras

El botón **Otra palabra** utiliza únicamente `data/words.json`: no hace consultas a la RAE y funciona sin conexión. Recorre las entradas en orden aleatorio sin repeticiones hasta completar una vuelta y evita repetir la última palabra al comenzar otra.

La última selección se conserva durante ese día en una caché local separada. Al cambiar la fecha, la app vuelve a obtener una palabra de la RAE. El fallback automático, en cambio, no guarda una selección local.

## Rotación semanal de palabras curadas

El workflow `.github/workflows/update-words.yml` se ejecuta los lunes a las 06:17 UTC y también permite una ejecución manual desde GitHub Actions. Antes de publicar pasa tres controles: `npm test` prueba la rotación, `npm run rotate:words` selecciona entradas locales y `npm run validate:words` valida el resultado. No consulta ninguna API ni necesita instalar dependencias.

`data/candidates.json` contiene 100 entradas curadas y aprobadas, cada una con palabra, definición, categoría y dos ejemplos redactados para el proyecto. En cada rotación, el script lee las 30 palabras publicadas anteriormente, las excluye y selecciona 30 entre el resto de forma aleatoria. Se necesitan al menos 60 candidatos y no se repite ninguna palabra de una semana a la siguiente.

La validación comprueba que las 30 entradas publicadas sean únicas, que las palabras sean simples y estén en minúscula, y que todas tengan una definición limpia, categoría y dos ejemplos válidos. También revisa las 100 entradas candidatas. Si falta contenido o falla cualquier test, el workflow se detiene antes del commit y conserva el respaldo anterior.

Solo cuando todos los controles pasan y el JSON cambia, el workflow crea un commit en `main` y GitHub Pages publica la nueva selección. Al ser entradas ya aprobadas, el push directo no introduce definiciones ni acepsiones nuevas sin revisión.

En local puedes ejecutar `npm test`, `npm run rotate:words` y `npm run validate:words`. El comando de rotación sustituye todo `data/words.json`, así que conviene revisar el diff antes de confirmarlo. Para cambiar el vocabulario, edita `data/candidates.json` y ejecuta los tests.

## Publicar en GitHub Pages

1. Sube la rama `main` a GitHub.
2. En el repositorio, abre **Settings → Pages → Build and deployment**.
3. En **Source**, elige **Deploy from a branch**.
4. Selecciona la rama **`main`** y la carpeta **`/ (root)`**, y pulsa **Save**.

La URL será `https://mikethrandir.github.io/palabra-del-dia/`. El `index.html` de la raíz redirige a `public/index.html`, por lo que GitHub Pages no necesita un proceso de compilación; el workflow de rotación es opcional y no interviene en la configuración inicial. GitHub Pages proporciona el HTTPS necesario para el service worker.

## Estructura

- `AGENTS.md`: reglas de trabajo para el agente.
- `index.html`: redirección de la portada a `public/index.html`.
- `data/words.json`: palabras de respaldo con definición, ejemplos y categoría.
- `data/candidates.json`: 100 entradas curadas con definición, categoría y dos ejemplos.
- `scripts/rotate-words.mjs`: rotador y validador local sin dependencias.
- `tests/rotate-words.test.mjs`: tests de rotación y de los controles de calidad.
- `.github/workflows/update-words.yml`: tests, rotación programada y publicación condicionada a la validación.
- `public/`: HTML, CSS y JS sin frameworks, manifiesto, service worker e iconos.
- `public/gato-lector.svg`: ilustración original usada para generar los iconos.
- `docs/backlog.md`: ideas para después de las fases acordadas.

Las fases y los comandos están en `AGENTS.md`.
