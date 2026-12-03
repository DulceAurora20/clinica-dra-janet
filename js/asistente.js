/* ============================================================
   ASISTENTE · entiende la pregunta y decide qué mostrar
   ENTENDER (palabras) -> DECIDIR (tema) -> ACTUAR (la página muestra la respuesta)
   Usa las "claves" de js/contenido.js. Más adelante puede reemplazarse por un modelo de IA.
   ============================================================ */
const Asistente = {
  // minúsculas, sin acentos ni signos
  normalizar(t) {
    return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
  },

  // Busca un elemento del sitio por su id y dice a qué área pertenece
  buscar(id) {
    let item = SITIO.servicios.find(x => x.id === id);   if (item) return { area: 'servicios', item };
    item = SITIO.casos.find(x => x.id === id);           if (item) return { area: 'casos', item };
    if (id === 'doctora')  return { area: 'nosotros', item: SITIO.doctora };
    if (id === 'contacto') return { area: 'contacto', item: SITIO.contacto };
    return null;
  },

  // Devuelve { area, item?, todos?, texto }  ·  Siempre contesta algo.
  // "pista" (opcional) = resultado de la red neuronal { dominio, confianza }: se usa cuando las palabras clave no bastan.
  responder(texto, pista) {
    const q = this.normalizar(texto).split(' ').filter(Boolean);
    const tiene = (...palabras) => palabras.some(p => q.includes(p));
    const puntos = it => it.claves.reduce((n, c) => n + (q.includes(c) ? 2 : 0), 0);
    const mejor = lista => lista.map(l => ({ ...l, p: puntos(l.item) })).filter(l => l.p > 0).sort((a, b) => b.p - a.p)[0];
    const dominio = pista && pista.dominio && pista.confianza >= .4 ? pista.dominio : null;

    if (tiene('hola', 'buenas', 'buenos', 'gracias', 'adios', 'hasta') && q.length <= 4)
      return { area: 'otro', texto: tiene('gracias') ? '¡Con gusto! Si necesitas algo más sobre nuestros servicios, casos clínicos, la doctora o cómo contactarnos, aquí estoy.' : tiene('adios', 'hasta') ? '¡Hasta pronto! Aquí estaré cuando quieras volver a preguntar.' : '¡Hola! Soy el asistente de la Clínica Dra. Janet. ¿Sobre qué servicio te gustaría saber?' };

    const casosItems = SITIO.casos.map(item => ({ area: 'casos', item }));
    // 1) palabras clave muy específicas (un servicio, un caso, la doctora, el contacto)
    if (dominio === 'casos' || tiene('caso', 'casos', 'antes', 'despues', 'fotos', 'resultados')) {
      const c = mejor(casosItems);
      if (c) return { area: 'casos', item: c.item, texto: c.item.respuesta };
      if (dominio === 'casos' || tiene('caso', 'casos', 'antes', 'despues', 'fotos', 'resultados')) return { area: 'casos', todos: true, texto: 'Aquí tienes nuestros casos clínicos con su antes y después. Toca el que te interese para ver las fases del tratamiento.' };
    }
    const candidatos = [
      ...SITIO.servicios.map(item => ({ area: 'servicios', item })),
      { area: 'nosotros', item: SITIO.doctora }, { area: 'contacto', item: SITIO.contacto }
    ];
    const enDominio = dominio ? candidatos.filter(c => c.area === dominio) : candidatos;
    const r = mejor(enDominio) || mejor(candidatos);
    if (r) return { area: r.area, item: r.item, texto: r.item.respuesta };

    // 2) sin palabras clave: se contesta según el tema que detectó la red neuronal
    const lista = SITIO.servicios.map(s => s.titulo.toLowerCase()).join(', ');
    const porDominio = {
      servicios: { area: 'servicios', todosServicios: true, texto: `Estos son nuestros servicios: ${lista}. ¿Sobre cuál te gustaría saber más?` },
      casos: { area: 'casos', todos: true, texto: 'Aquí tienes nuestros casos clínicos con su antes y después.' },
      nosotros: { area: 'nosotros', item: SITIO.doctora, texto: SITIO.doctora.respuesta },
      contacto: { area: 'contacto', item: SITIO.contacto, texto: SITIO.contacto.respuesta }
    };
    if (tiene('servicios', 'servicio', 'tratamientos', 'tratamiento', 'procedimientos', 'ofrecen')) return porDominio.servicios;
    if (dominio && porDominio[dominio]) return porDominio[dominio];

    // 3) no se entendió: igual se contesta y se orienta
    return { area: 'servicios', todosServicios: true, texto: `No tengo ese dato exacto, pero con gusto te ayudo con otra cosa. Puedo hablarte de nuestros servicios (${lista}), mostrarte casos clínicos, contarte sobre la doctora o darte los datos para agendar tu cita. ¿Qué te interesa?` };
  }
};
