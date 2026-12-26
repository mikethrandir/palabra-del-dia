import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ARCHIVO_SALIDA = fileURLToPath(new URL('../data/words.json', import.meta.url));
const ARCHIVO_CANDIDATOS = fileURLToPath(new URL('../data/candidates.json', import.meta.url));

function esPalabraSimple(palabra) {
  return palabra === palabra.toLowerCase() &&
    palabra.length >= 3 &&
    /^[\p{L}]+(?:-[\p{L}]+)?$/u.test(palabra);
}

function esTextoUtil(texto, longitudMinima) {
  return typeof texto === 'string' &&
    texto.length >= longitudMinima &&
    texto.length <= 500 &&
    !/[\[\]{}<>]/.test(texto) &&
    !/[\u0000-\u001f\u007f]/.test(texto);
}

export function validarEntradas(entradas, { limite } = {}) {
  if (!Array.isArray(entradas) || (limite !== undefined && entradas.length !== limite)) {
    throw new Error(limite === undefined
      ? 'Las entradas deben ser una lista.'
      : `Se necesitan exactamente ${limite} entradas.`);
  }

  const palabrasVistas = new Set();
  for (const [indice, entrada] of entradas.entries()) {
    const posicion = indice + 1;
    if (!entrada || typeof entrada !== 'object' ||
      typeof entrada.palabra !== 'string' ||
      typeof entrada.categoria !== 'string' ||
      !Array.isArray(entrada.ejemplos)) {
      throw new Error(`La entrada ${posicion} no tiene el formato esperado.`);
    }
    if (!esPalabraSimple(entrada.palabra) || palabrasVistas.has(entrada.palabra)) {
      throw new Error(`La entrada ${posicion} tiene una palabra inválida o duplicada.`);
    }
    if (!esTextoUtil(entrada.definicion, 12)) {
      throw new Error(`La entrada ${posicion} tiene una definición inválida.`);
    }
    if (!entrada.categoria.trim() ||
      entrada.ejemplos.length !== 2 ||
      entrada.ejemplos.some((ejemplo) => !esTextoUtil(ejemplo, 10))) {
      throw new Error(`La entrada ${posicion} debe tener categoría y dos ejemplos válidos.`);
    }
    palabrasVistas.add(entrada.palabra);
  }
  return true;
}

function barajar(entradas, aleatorio) {
  const resultado = [...entradas];
  for (let indice = resultado.length - 1; indice > 0; indice -= 1) {
    const otroIndice = Math.floor(aleatorio() * (indice + 1));
    [resultado[indice], resultado[otroIndice]] = [resultado[otroIndice], resultado[indice]];
  }
  return resultado;
}

export function generarRotacion({
  candidatos,
  anteriores = [],
  limite = 30,
  aleatorio = Math.random
} = {}) {
  validarEntradas(candidatos);
  if (candidatos.length < limite * 2) {
    throw new Error(`Se necesitan al menos ${limite * 2} candidatos para rotar ${limite} entradas sin repetición semanal.`);
  }

  const excluidas = new Set(anteriores);
  const elegibles = candidatos.filter((entrada) => !excluidas.has(entrada.palabra));
  if (elegibles.length < limite) {
    throw new Error(`Solo quedan ${elegibles.length} candidatos sin repetir la semana anterior; se necesitan ${limite}.`);
  }

  const seleccion = barajar(elegibles, aleatorio).slice(0, limite);
  validarEntradas(seleccion, { limite });
  return seleccion;
}

async function leerAnteriores(archivo) {
  try {
    const datos = JSON.parse(await readFile(archivo, 'utf8'));
    if (!Array.isArray(datos)) {
      return [];
    }
    return datos
      .map((entrada) => typeof entrada === 'string' ? entrada : entrada?.palabra)
      .filter((palabra) => typeof palabra === 'string');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

export async function actualizarArchivo({
  archivo = ARCHIVO_SALIDA,
  archivoCandidatos = ARCHIVO_CANDIDATOS,
  candidatos: candidatosOpcion,
  anteriores: anterioresOpcion,
  aleatorio = Math.random
} = {}) {
  const candidatos = candidatosOpcion ?? JSON.parse(await readFile(archivoCandidatos, 'utf8'));
  const anteriores = anterioresOpcion ?? await leerAnteriores(archivo);
  const palabras = generarRotacion({ candidatos, anteriores, aleatorio });
  await writeFile(archivo, `${JSON.stringify(palabras, null, 2)}\n`, 'utf8');
  return palabras;
}

async function main() {
  if (process.argv.includes('--validar')) {
    const [palabras, candidatos] = await Promise.all([
      readFile(ARCHIVO_SALIDA, 'utf8').then(JSON.parse),
      readFile(ARCHIVO_CANDIDATOS, 'utf8').then(JSON.parse)
    ]);
    validarEntradas(palabras, { limite: 30 });
    validarEntradas(candidatos);
    if (candidatos.length < 60) {
      throw new Error('Se necesitan al menos 60 candidatos para la rotación semanal.');
    }
    console.log(`Rotación válida: 30 entradas publicadas y ${candidatos.length} candidatas.`);
    return;
  }

  const palabras = await actualizarArchivo();
  console.log(`Rotación actualizada con ${palabras.length} entradas curadas.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
