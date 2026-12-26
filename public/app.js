const elementos = {
  fecha: document.querySelector('#fecha'),
  palabra: document.querySelector('#palabra'),
  categoria: document.querySelector('#categoria'),
  definicion: document.querySelector('#definicion'),
  etimologia: document.querySelector('#etimologia'),
  ejemplos: document.querySelector('#ejemplos'),
  estado: document.querySelector('#estado'),
  otraPalabra: document.querySelector('#otra-palabra')
};

const RAE_API_BASE = 'https://rae-api.com/api';
const RAE_CACHE_KEY = 'palabra-del-dia-rae';
const LOCAL_CACHE_KEY = 'palabra-del-dia-local';
let palabrasLocales = null;
let mazoLocal = [];
let indiceMazo = 0;

function mostrarFecha(fecha) {
  elementos.fecha.textContent = fecha.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function claveFecha(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function leerCache(clave, fecha) {
  try {
    const cache = JSON.parse(localStorage.getItem(clave));
    if (
      cache?.fecha !== claveFecha(fecha) ||
      typeof cache?.datos?.palabra !== 'string' ||
      typeof cache?.datos?.definicion !== 'string' ||
      !Array.isArray(cache?.datos?.ejemplos)
    ) {
      return null;
    }
    return cache.datos;
  } catch {
    return null;
  }
}

function guardarCache(clave, fecha, datos) {
  try {
    localStorage.setItem(clave, JSON.stringify({
      fecha: claveFecha(fecha),
      datos
    }));
  } catch (error) {
    console.warn('No se pudo guardar la caché diaria:', error);
  }
}

function barajarPalabras(palabras) {
  const barajadas = [...palabras];
  for (let indice = barajadas.length - 1; indice > 0; indice -= 1) {
    const otroIndice = Math.floor(Math.random() * (indice + 1));
    [barajadas[indice], barajadas[otroIndice]] = [barajadas[otroIndice], barajadas[indice]];
  }
  return barajadas;
}

function elegirPalabraLocal(palabras, palabraActual = '') {
  if (indiceMazo >= mazoLocal.length) {
    mazoLocal = barajarPalabras(palabras);
    indiceMazo = 0;
  }

  if (mazoLocal.length > 1 && mazoLocal[indiceMazo].palabra === palabraActual) {
    const otroIndice = (indiceMazo + 1) % mazoLocal.length;
    [mazoLocal[indiceMazo], mazoLocal[otroIndice]] = [mazoLocal[otroIndice], mazoLocal[indiceMazo]];
  }

  const actual = mazoLocal[indiceMazo];
  indiceMazo += 1;
  return actual;
}

function mostrarPalabraLocal(actual) {
  elementos.palabra.textContent = actual.palabra;
  elementos.categoria.textContent = actual.categoria;
  elementos.definicion.textContent = actual.definicion;
  elementos.etimologia.textContent = '';
  elementos.ejemplos.replaceChildren(...actual.ejemplos.map((ejemplo) => {
    const item = document.createElement('li');
    item.textContent = ejemplo;
    return item;
  }));
  elementos.estado.textContent = '';
}

function mapearRespuestaRAE(data) {
  const significado = data.meanings?.[0];
  const sense = significado?.senses?.[0];

  return {
    palabra: data.word,
    categoria: sense?.category_labels?.join(', ') || traducirCategoria(sense?.category),
    definicion: sense?.description || sense?.raw || 'Sin definición disponible.',
    etimologia: significado?.origin?.raw || '',
    ejemplos: sense?.examples?.length > 0
      ? sense.examples
      : ['No hay ejemplos disponibles para esta palabra.']
  };
}

function traducirCategoria(categoria) {
  const mapa = {
    'noun': 'sustantivo',
    'adjective': 'adjetivo',
    'verb': 'verbo',
    'adverb': 'adverbio',
    'preposition': 'preposición',
    'conjunction': 'conjunción',
    'pronoun': 'pronombre',
    'interjection': 'interjección'
  };
  return mapa[categoria] || categoria || '';
}

async function obtenerPalabraAleatoriaRAE() {
  // Paso 1: obtener una palabra aleatoria del diccionario
  const respAleatoria = await fetch(`${RAE_API_BASE}/random`);
  if (!respAleatoria.ok) {
    throw new Error(`Error al obtener palabra aleatoria: HTTP ${respAleatoria.status}`);
  }

  const datosAleatorios = await respAleatoria.json();
  if (!datosAleatorios.ok || !datosAleatorios.data?.word) {
    throw new Error('La API no devolvió una palabra aleatoria válida');
  }

  const palabra = datosAleatorios.data.word;

  // Paso 2: obtener la definición completa
  const respPalabra = await fetch(`${RAE_API_BASE}/words/${encodeURIComponent(palabra)}`);
  if (!respPalabra.ok) {
    throw new Error(`Error al obtener definición de "${palabra}": HTTP ${respPalabra.status}`);
  }

  const datosPalabra = await respPalabra.json();
  if (!datosPalabra.ok || !datosPalabra.data) {
    throw new Error(`La API no devolvió datos para "${palabra}"`);
  }

  return mapearRespuestaRAE(datosPalabra.data);
}

function mostrarPalabraRAE(datos) {
  elementos.palabra.textContent = datos.palabra;
  elementos.categoria.textContent = datos.categoria;
  elementos.definicion.textContent = datos.definicion;
  elementos.etimologia.textContent = datos.etimologia
    ? `Etimología: ${datos.etimologia}`
    : '';
  elementos.ejemplos.replaceChildren(...datos.ejemplos.map((ejemplo) => {
    const item = document.createElement('li');
    item.textContent = ejemplo;
    return item;
  }));
  elementos.estado.textContent = '';
}

async function cargarPalabrasLocales() {
  const respuesta = await fetch('../data/words.json');
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar data/words.json: HTTP ${respuesta.status}`);
  }

  const palabras = await respuesta.json();
  if (!Array.isArray(palabras) || palabras.length === 0) {
    throw new Error('data/words.json no contiene una lista de palabras válida');
  }

  return palabras;
}

async function obtenerPalabrasLocales() {
  if (!palabrasLocales) {
    palabrasLocales = await cargarPalabrasLocales();
  }
  return palabrasLocales;
}

async function cambiarPalabraLocal() {
  elementos.otraPalabra.disabled = true;
  try {
    elementos.estado.textContent = 'Cargando palabras locales...';
    const palabras = await obtenerPalabrasLocales();
    const actual = elegirPalabraLocal(palabras, elementos.palabra.textContent);
    guardarCache(LOCAL_CACHE_KEY, new Date(), actual);
    mostrarPalabraLocal(actual);
  } catch (error) {
    elementos.estado.textContent = 'No se pudo cargar otra palabra. Inténtalo de nuevo.';
    console.error(error);
  } finally {
    elementos.otraPalabra.disabled = false;
  }
}

async function iniciar() {
  const fecha = new Date();
  mostrarFecha(fecha);

  const datosLocales = leerCache(LOCAL_CACHE_KEY, fecha);
  if (datosLocales) {
    mostrarPalabraLocal(datosLocales);
    return;
  }

  const datosCache = leerCache(RAE_CACHE_KEY, fecha);
  if (datosCache) {
    mostrarPalabraRAE(datosCache);
    return;
  }

  try {
    elementos.estado.textContent = 'Cargando palabra desde la RAE...';
    const datos = await obtenerPalabraAleatoriaRAE();
    guardarCache(RAE_CACHE_KEY, fecha, datos);
    mostrarPalabraRAE(datos);
  } catch (errorRAE) {
    console.warn('No se pudo conectar con la API de la RAE, usando datos locales:', errorRAE);

    try {
      elementos.estado.textContent = 'Usando datos locales (API de la RAE no disponible)...';
      const palabras = await obtenerPalabrasLocales();
      mostrarPalabraLocal(elegirPalabraLocal(palabras));
    } catch (errorLocal) {
      elementos.estado.textContent = 'No se pudo cargar la palabra. Comprueba tu conexión y vuelve a intentarlo.';
      console.error(errorLocal);
    }
  }
}

if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch((error) => {
    console.warn('No se pudo registrar el service worker:', error);
  });
}

elementos.otraPalabra.addEventListener('click', cambiarPalabraLocal);

iniciar().finally(() => {
  elementos.otraPalabra.disabled = false;
});
