import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  actualizarArchivo,
  generarRotacion,
  validarEntradas
} from '../scripts/rotate-words.mjs';

function entrada(palabra) {
  return {
    palabra,
    definicion: `Definición suficientemente clara de ${palabra}.`,
    ejemplos: [
      `Primer ejemplo de uso de ${palabra}.`,
      `Segundo ejemplo de uso de ${palabra}.`
    ],
    categoria: 'general'
  };
}

function candidatosArtificiales(cantidad) {
  return Array.from({ length: cantidad }, (_, indice) =>
    entrada(`palabra${'x'.repeat(indice + 1)}`)
  );
}

async function leerCandidatos() {
  return JSON.parse(await readFile(new URL('../data/candidates.json', import.meta.url), 'utf8'));
}

test('las 100 entradas curadas son únicas y tienen dos ejemplos', async () => {
  const candidatos = await leerCandidatos();
  assert.equal(candidatos.length, 100);
  assert.equal(new Set(candidatos.map((entrada) => entrada.palabra)).size, 100);
  assert.equal(candidatos.reduce((total, entrada) => total + entrada.ejemplos.length, 0), 200);
  assert.equal(validarEntradas(candidatos), true);
});

test('la rotación excluye las 30 palabras publicadas anteriormente', async () => {
  const candidatos = await leerCandidatos();
  const anteriores = candidatos.slice(0, 30).map((entrada) => entrada.palabra);
  const seleccion = generarRotacion({
    candidatos,
    anteriores,
    aleatorio: () => 0.25
  });

  assert.equal(seleccion.length, 30);
  assert.equal(new Set(seleccion.map((entrada) => entrada.palabra)).size, 30);
  assert.ok(seleccion.every((entrada) => !anteriores.includes(entrada.palabra)));
  assert.ok(seleccion.every((entrada) => candidatos.includes(entrada)));
  assert.equal(validarEntradas(seleccion, { limite: 30 }), true);
});

test('dos rotaciones consecutivas no comparten palabras', async () => {
  const candidatos = await leerCandidatos();
  const iniciales = candidatos.slice(0, 30).map((entrada) => entrada.palabra);
  const primera = generarRotacion({ candidatos, anteriores: iniciales, aleatorio: () => 0.25 });
  const palabrasPrimera = primera.map((entrada) => entrada.palabra);
  const segunda = generarRotacion({ candidatos, anteriores: palabrasPrimera, aleatorio: () => 0.5 });
  const palabrasSegunda = segunda.map((entrada) => entrada.palabra);

  assert.ok(palabrasPrimera.every((palabra) => !palabrasSegunda.includes(palabra)));
});

test('la misma semilla produce la misma rotación', async () => {
  const candidatos = await leerCandidatos();
  const primera = generarRotacion({ candidatos, aleatorio: () => 0.1 });
  const segunda = generarRotacion({ candidatos, aleatorio: () => 0.1 });
  assert.deepEqual(primera, segunda);
});

test('exige al menos el doble de candidatos que entradas publicadas', () => {
  const candidatos = candidatosArtificiales(10);
  assert.throws(
    () => generarRotacion({ candidatos }),
    /al menos 60 candidatos/
  );
});

test('falla si no quedan 30 candidatos sin repetir la semana anterior', () => {
  const candidatos = candidatosArtificiales(60);
  const anteriores = candidatos.slice(0, 45).map((entrada) => entrada.palabra);
  assert.throws(
    () => generarRotacion({ candidatos, anteriores }),
    /Solo quedan 15 candidatos/
  );
});

test('el validador rechaza duplicados, palabras inválidas, marcas y ejemplos incompletos', () => {
  const duplicadas = [entrada('aurora'), entrada('aurora')];
  assert.throws(() => validarEntradas(duplicadas, { limite: 2 }), /duplicada/);

  const mayuscula = [entrada('Aurora'), entrada('brisa')];
  assert.throws(() => validarEntradas(mayuscula, { limite: 2 }), /inválida/);

  const locucion = [entrada('dos palabras'), entrada('brisa')];
  assert.throws(() => validarEntradas(locucion, { limite: 2 }), /inválida/);

  const conMarcas = [entrada('aurora'), entrada('brisa')];
  conMarcas[0].definicion = 'Definición con {{marca}} residual.';
  assert.throws(() => validarEntradas(conMarcas, { limite: 2 }), /definición inválida/);

  const sinEjemplos = [entrada('aurora'), entrada('brisa')];
  sinEjemplos[0].ejemplos = ['Un único ejemplo.'];
  assert.throws(() => validarEntradas(sinEjemplos, { limite: 2 }), /dos ejemplos/);
});

test('actualizarArchivo lee las palabras anteriores y escribe una rotación válida', async (t) => {
  const directorio = await mkdtemp(join(tmpdir(), 'palabras-rotacion-'));
  t.after(() => rm(directorio, { recursive: true, force: true }));
  const archivo = join(directorio, 'words.json');
  const candidatos = await leerCandidatos();
  const anteriores = candidatos.slice(0, 30);
  await writeFile(archivo, JSON.stringify(anteriores), 'utf8');

  const seleccion = await actualizarArchivo({
    archivo,
    candidatos,
    aleatorio: () => 0.25
  });
  const guardadas = JSON.parse(await readFile(archivo, 'utf8'));
  const palabrasAnteriores = anteriores.map((entrada) => entrada.palabra);

  assert.deepEqual(seleccion, guardadas);
  assert.equal(guardadas.length, 30);
  assert.ok(guardadas.every((entrada) => !palabrasAnteriores.includes(entrada.palabra)));
  assert.equal(validarEntradas(guardadas, { limite: 30 }), true);
});

test('un fallo de rotación conserva intacto el archivo anterior', async (t) => {
  const directorio = await mkdtemp(join(tmpdir(), 'palabras-rotacion-'));
  t.after(() => rm(directorio, { recursive: true, force: true }));
  const archivo = join(directorio, 'words.json');
  const candidatos = candidatosArtificiales(60);
  const anteriores = candidatos.slice(0, 45).map((entrada) => entrada.palabra);
  const original = `${JSON.stringify(candidatos.slice(0, 30), null, 2)}\n`;
  await writeFile(archivo, original, 'utf8');

  await assert.rejects(
    () => actualizarArchivo({ archivo, candidatos, anteriores }),
    /Solo quedan 15 candidatos/
  );
  assert.equal(await readFile(archivo, 'utf8'), original);
});
