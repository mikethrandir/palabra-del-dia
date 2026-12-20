# Palabra del día

Web mínima que muestra cada día una palabra del castellano con su definición y dos ejemplos. Proyecto de aprendizaje por fases: app estática, tests E2E con Playwright, pruebas de API con Bruno y CI.

## Fase 1: ver la página

1. Abre esta carpeta en VS Code.
2. Inicia Live Server sirviendo la **raíz del repo**.
3. Abre `public/index.html` (por ejemplo, `http://127.0.0.1:5500/public/index.html`).

La página lee `data/words.json` y elige la palabra con `día del año % número de palabras`.

## Estructura

- `AGENTS.md`: reglas de trabajo para el agente.
- `data/words.json`: 30 palabras con definición, ejemplos y categoría.
- `public/`: HTML, CSS y JS sin frameworks.
- `docs/backlog.md`: ideas para después de las fases acordadas.

Las fases y los comandos están en `AGENTS.md`.
