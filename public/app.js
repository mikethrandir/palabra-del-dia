const elementos = {
  fecha: document.querySelector('#fecha'),
  palabra: document.querySelector('#palabra'),
  categoria: document.querySelector('#categoria'),
  definicion: document.querySelector('#definicion'),
  ejemplos: document.querySelector('#ejemplos'),
  estado: document.querySelector('#estado')
};

function diaDelAnio(fecha) {
  const inicio = Date.UTC(fecha.getFullYear(), 0, 1);
  const actual = Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  return Math.floor((actual - inicio) / 86400000) + 1;
}

function mostrarPalabra(palabras, fecha) {
  const indice = diaDelAnio(fecha) % palabras.length;
  const actual = palabras[indice];

  elementos.fecha.textContent = fecha.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  elementos.palabra.textContent = actual.palabra;
  elementos.categoria.textContent = actual.categoria;
  elementos.definicion.textContent = actual.definicion;
  elementos.ejemplos.replaceChildren(...actual.ejemplos.map((ejemplo) => {
    const item = document.createElement('li');
    item.textContent = ejemplo;
    return item;
  }));
  elementos.estado.textContent = '';
}

async function iniciar() {
  try {
    elementos.estado.textContent = 'Cargando palabra del día...';
    const respuesta = await fetch('../data/words.json');
    if (!respuesta.ok) {
      throw new Error(`No se pudo cargar data/words.json: HTTP ${respuesta.status}`);
    }

    const palabras = await respuesta.json();
    if (!Array.isArray(palabras) || palabras.length === 0) {
      throw new Error('data/words.json no contiene una lista de palabras válida');
    }

    mostrarPalabra(palabras, new Date());
  } catch (error) {
    elementos.estado.textContent = 'No se pudo cargar la palabra. Sirve la raíz del repo con Live Server y abre public/index.html.';
    console.error(error);
  }
}

iniciar();
