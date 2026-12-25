# Palabra del día

Web mínima que muestra una palabra aleatoria del castellano con su definición y ejemplos, obtenida de la API no oficial de la RAE (rae-api.com). Proyecto de aprendizaje por fases: app estática, tests E2E con Playwright, pruebas de API con Bruno y CI.

## Fase 1: ver la página

1. Abre esta carpeta en VS Code.
2. Inicia Live Server sirviendo la **raíz del repo**.
3. Abre `public/index.html` (por ejemplo, `http://127.0.0.1:5500/public/index.html`).

La página consulta `https://rae-api.com/api/random` y elige una palabra aleatoria en cada carga. Si la API no está disponible, usa `data/words.json` como respaldo (también al azar).

## Estructura

- `AGENTS.md`: reglas de trabajo para el agente.
- `data/words.json`: palabras de respaldo con definición, ejemplos y categoría.
- `public/`: HTML, CSS y JS sin frameworks.
- `docs/backlog.md`: ideas para después de las fases acordadas.

Las fases y los comandos están en `AGENTS.md`.
