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

function diaDelAnio(fecha) {
  const inicio = Date.UTC(fecha.getFullYear(), 0, 1);
  const actual = Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  return Math.floor((actual - inicio) / 86400000) + 1;
}

function mostrarFecha(fecha) {
  elementos.fecha.textContent = fecha.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function mostrarPalabraLocal(palabras, fecha) {
  const indice = diaDelAnio(fecha) % palabras.length;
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

async function obtenerPalabraDelDiaRAE() {
  // Paso 1: obtener la palabra del día
  const respDiaria = await fetch(`${RAE_API_BASE}/daily`);
  if (!respDiaria.ok) {
    throw new Error(`Error al obtener palabra del día: HTTP ${respDiaria.status}`);
  }

  const datosDiarios = await respDiaria.json();
  if (!datosDiarios.ok || !datosDiarios.data?.word) {
    throw new Error('La API no devolvió una palabra del día válida');
  }

  const palabra = datosDiarios.data.word;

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

function mostrarPalabraRAE(datos, fecha) {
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

  try {
    elementos.estado.textContent = 'Cargando palabra del día desde la RAE...';
    const datos = await obtenerPalabraDelDiaRAE();
    mostrarPalabraRAE(datos, fecha);
  } catch (errorRAE) {
    console.warn('No se pudo conectar con la API de la RAE, usando datos locales:', errorRAE);

    try {
      elementos.estado.textContent = 'Usando datos locales (API de la RAE no disponible)...';
      const palabras = await cargarPalabrasLocales();
      mostrarPalabraLocal(palabras, fecha);
    } catch (errorLocal) {
      elementos.estado.textContent = 'No se pudo cargar la palabra. Sirve la raíz del repo con Live Server y abre public/index.html.';
      console.error(errorLocal);
    }
  }
}

iniciar();
