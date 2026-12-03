/* ============================================================
   CLASIFICADOR · usa la red neuronal entrenada (carpeta modelo/)
   texto -> normalizar -> tokenizar -> quitar stopwords -> vector (Bag of Words) -> red -> dominio
   Es el MISMO preprocesamiento que entrenamiento/js (pasos 2, 3 y 4); si cambia allá, cambia aquí.
   Archivos que necesita (se copian con entrenamiento/copiar_a_pagina.bat):
     modelo/modelo.json, modelo/pesos.bin, modelo/vocabulario.json, modelo/dominios.json
     vendor/tfjs/tf.min.js  (si no está, se descarga de internet)
   Necesita abrir la página con iniciar.bat (servidor local): con doble clic en index.html el navegador bloquea la carga.
   ============================================================ */
const Clasificador = (() => {
  const STOPWORDS = new Set(['a', 'al', 'de', 'del', 'el', 'la', 'las', 'los', 'un', 'una', 'unos', 'unas', 'y', 'o', 'en', 'por', 'para', 'con', 'se', 'su', 'sus', 'es', 'son']);
  const NOMBRES = { servicios: 'Servicios', casos: 'Casos clínicos', nosotros: 'Nosotros', contacto: 'Contacto' };
  let modelo = null, vocabulario = [], indice = new Map(), dominios = [], promesa = null;

  const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:()"']/g, '').replace(/\s+/g, ' ').trim();
  const tokenizar = t => t.split(' ').filter(x => x !== '');
  const limpiar = tokens => tokens.filter(x => !STOPWORDS.has(x));

  function cargarScript(src) {
    return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); });
  }

  async function iniciar() {
    if (!window.tf) {
      try { await cargarScript('vendor/tfjs/tf.min.js'); }
      catch (e) { await cargarScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js'); }
    }
    const [v, d] = await Promise.all([fetch('modelo/vocabulario.json').then(r => r.json()), fetch('modelo/dominios.json').then(r => r.json())]);
    vocabulario = v; dominios = d; indice = new Map(v.map((p, i) => [p, i]));
    modelo = await tf.loadLayersModel('modelo/modelo.json');
    return true;
  }

  return {
    // Carga el modelo una sola vez. Devuelve true si quedó listo, false si falta algo (la página sigue funcionando).
    cargar() {
      if (!promesa) promesa = iniciar().catch(e => { console.warn('[Clasificador] no disponible:', e.message); modelo = null; return false; });
      return promesa;
    },
    get listo() { return !!modelo; },
    nombre: d => NOMBRES[d] || d,

    // Devuelve { dominio, confianza, probabilidades:{dominio:prob}, tokens } o null si no hay palabras conocidas
    predecir(texto) {
      if (!modelo) return null;
      const tokens = limpiar(tokenizar(normalizar(texto)));
      const vector = new Array(vocabulario.length).fill(0);
      let conocidas = 0;
      tokens.forEach(t => { const i = indice.get(t); if (i !== undefined) { vector[i] = 1; conocidas++; } });
      if (!conocidas) return { dominio: null, confianza: 0, probabilidades: {}, tokens };
      const p = tf.tidy(() => Array.from(modelo.predict(tf.tensor2d([vector])).dataSync()));
      const mejor = p.indexOf(Math.max(...p));
      return { dominio: dominios[mejor], confianza: p[mejor], probabilidades: Object.fromEntries(dominios.map((d, i) => [d, p[i]])), tokens };
    }
  };
})();
