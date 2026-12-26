# Palabra del día

Web mínima que muestra cada día una palabra del castellano con su definición y ejemplos, obtenue de la API no oficial de la RAE (rae-api.com) y guardada en el navegador. Proyecto de aprendizaje por fases: app estática, tests E2E con Playwright, pruebas de API con Bruno y CI.

## Fase 1: ver la página

1. Abre esta carpeta en VS Code.
2. Inicia Live Server sirviendo la **raíz del repo**.
3. Abre `public/index.html` (por ejemplo, `http://127.0.0.1:5500/public/index.html`).

La primera carga del día consulta `https://rae-api.com/api/random` y después `https://rae-api.com/api/words/{palabra}`. El resultado se guarda en `localStorage` y se reutiliza durante ese día sin más llamadas a la API. Si la API no está disponible, usa `data/words.json` como respaldo (al azar y sin guardar en la caché de la RAE).

## Estructura

- `AGENTS.md`: reglas de trabajo para el agente.
- `data/words.json`: palabras de respaldo con definición, ejemplos y categoría.
- `public/`: HTML, CSS y JS sin frameworks.
- `docs/backlog.md`: ideas para después de las fases acordadas.

Las fases y los comandos están en `AGENTS.md`.
