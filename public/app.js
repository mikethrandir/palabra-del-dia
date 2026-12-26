const elementos = {
  fecha: document.querySelector('#fecha'),
  palabra: document.querySelector('#palabra'),
  categoria: document.querySelector('#categoria'),
  definicion: document.querySelector('#definicion'),
  etimologia: document.querySelector('#etimologia'),
  ejemplos: document.querySelector('#ejemplos'),
  estado: document.querySelector('#estado')
};

const RAE_API_BASE = 'https://rae-api.com/api';
const CACHE_KEY = 'palabra-del-dia-rae';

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

function leerCacheRAE(fecha) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY));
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

function guardarCacheRAE(fecha, datos) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      fecha: claveFecha(fecha),
      datos
    }));
  } catch (error) {
    console.warn('No se pudo guardar la caché de la RAE:', error);
  }
}

function mostrarPalabraLocal(palabras) {
  const indice = Math.floor(Math.random() * palabras.length);
  const actual = palabras[indice];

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

async function iniciar() {
  const fecha = new Date();
  mostrarFecha(fecha);

  const datosCache = leerCacheRAE(fecha);
  if (datosCache) {
    mostrarPalabraRAE(datosCache);
    return;
  }

  try {
    elementos.estado.textContent = 'Cargando palabra desde la RAE...';
    const datos = await obtenerPalabraAleatoriaRAE();
    guardarCacheRAE(fecha, datos);
    mostrarPalabraRAE(datos);
  } catch (errorRAE) {
    console.warn('No se pudo conectar con la API de la RAE, usando datos locales:', errorRAE);

    try {
      elementos.estado.textContent = 'Usando datos locales (API de la RAE no disponible)...';
      const palabras = await cargarPalabrasLocales();
      mostrarPalabraLocal(palabras);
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

iniciar();
