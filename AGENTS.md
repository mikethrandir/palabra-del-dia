# AGENTS.md

## Proyecto
"Palabra del día": web que muestra cada día una palabra del diccionario español (castellano) con ejemplos de uso. Proyecto personal de aprendizaje: app mínima + tests E2E (Playwright) + pruebas de API (Bruno) + CI.

## Reglas de alcance (importantes)
- El usuario aprende: explica los cambios clave en 2-3 frases por PR, no generes soluciones opacas.
- No añadas dependencias, frameworks ni bases de datos sin pedírmelo explícitamente. Primero lo simple.
- Cada tarea termina en: código funcionando + commit descriptivo.
- No hagas refactor cosmético ni mejores el diseño sin que se pida.
- Commits en español, formato: `feat:`, `fix:`, `test:`, `ci:`, `docs:`.
- Antes de un cambio grande, propón el plan en 3-5 líneas y espera OK.

## Fases acordadas
1. Fase 1: página estática que lee data/words.json y muestra la palabra según la fecha (día del año módulo nº de palabras).
2. Fase 2: tests E2E con Playwright + colección Bruno.
3. Fase 3: pipeline CI que ejecuta los tests en cada PR.

## Comandos
- `npx playwright test` (fase 2)
- Servir local: extensión Live Server de VS Code (fase 1)
