
/* Laboratorio de validación funcional - Clínica Dra. Janet
   Compatible con iniciar.py, sin Vite. */

(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const REFERENCIA = 92.5;

  const catalogo = [
    ['Servicios', 'servicios', [
      '¿Qué tratamientos dentales ofrecen?',
      'Quiero saber sobre implantes dentales',
      '¿Pueden colocarme brackets?',
      'Necesito una limpieza dental',
      '¿Realizan blanqueamiento de dientes?',
      '¿Qué es una rehabilitación oral?',
      'Quiero arreglar una caries',
      '¿Tienen tratamiento de ortodoncia?',
      '¿Hacen coronas dentales?',
      '¿Atienden problemas de encías?',
      '¿Pueden reparar un diente roto?',
      'Me interesa una prótesis dental',
      '¿Qué servicios tienen para mejorar mi sonrisa?',
      '¿Tratan las muelas del juicio?',
      '¿Realizan resinas dentales?'
    ]],
    ['Casos clínicos', 'casos', [
      '¿Puedo ver casos clínicos?',
      'Muéstrame fotografías de antes y después',
      '¿Tienen resultados de tratamientos realizados?',
      'Quiero ver ejemplos de pacientes atendidos',
      '¿Dónde están las fotos de los casos?',
      'Enséñame los cambios de sonrisa de otros pacientes',
      '¿Hay evidencia visual de los tratamientos?',
      'Quiero conocer un caso de rehabilitación',
      '¿Puedo consultar sus casos de éxito?',
      'Muéstrame los resultados clínicos'
    ]],
    ['Nosotros', 'nosotros', [
      '¿Quién es la doctora Janet?',
      '¿Cuál es la experiencia de la odontóloga?',
      'Quiero conocer al equipo de la clínica',
      '¿Quién atiende a los pacientes?',
      'Cuéntame sobre la doctora',
      '¿Cuál es la historia del consultorio?',
      '¿Qué formación tiene la dentista?',
      '¿Quiénes son ustedes?',
      'Me gustaría conocer a la especialista',
      '¿Cómo es su equipo de trabajo?'
    ]],
    ['Contacto', 'contacto', [
      '¿Cómo puedo agendar una cita?',
      '¿Cuál es el número de teléfono?',
      '¿Dónde se encuentra el consultorio?',
      '¿Cuáles son sus horarios?',
      'Necesito la dirección de la clínica',
      '¿Cómo puedo comunicarme con ustedes?',
      '¿Tienen WhatsApp para reservar?',
      'Quiero solicitar una consulta',
      '¿En qué horario atienden?',
      '¿Cómo llego a sus instalaciones?'
    ]],
    ['Exploración mixta', null, [
      '¿Puedo agendar una cita para implantes?',
      '¿Tienen fotos de resultados de ortodoncia?',
      '¿La doctora realiza tratamientos de encías?',
      '¿Cuánto cuesta la consulta y dónde están?',
      '¿Me enseñan casos de rehabilitación oral?',
      '¿Puedo contactar al especialista en implantes?',
      '¿Qué tratamientos recomiendan para una sonrisa sana?',
      'Quiero conocer sus instalaciones y horarios',
      '¿Tienen ejemplos de pacientes con carillas?',
      '¿Quién puede atenderme mañana por una caries?'
    ]],
    ['Fuera de alcance', null, [
      '¿Cuál es la capital de Japón?',
      'Necesito comprar un automóvil',
      '¿Quién ganó el partido de fútbol?',
      'Explícame cómo instalar Linux',
      '¿Qué temperatura hará mañana?'
    ]]
  ];

  const casos = catalogo.flatMap(
    ([grupo, esperado, preguntas]) =>
      preguntas.map(texto => ({ grupo, esperado, texto }))
  );

  let registros = [];

  function estado(mensaje, error = false) {
    $('estado').textContent = mensaje;
    $('estado').className = 'status' + (error ? ' error' : '');
  }

  function escapeHTML(valor) {
    return String(valor ?? '').replace(
      /[&<>"']/g,
      c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[c])
    );
  }

  function indicador(valor) {
    if (valor === null) return '<span class="na">—</span>';
    return valor
      ? '<span class="ok">Sí</span>'
      : '<span class="bad">No</span>';
  }

  function acierto(esperado, obtenido) {
    return esperado === null ? null : esperado === obtenido;
  }

  function porcentaje(aciertos, total) {
    return total
      ? (100 * aciertos / total).toFixed(1) + '%'
      : '—';
  }

  function pintarMetricas() {
    const etiquetados = registros.filter(
      r => r.esperado !== null
    );

    const n = etiquetados.length;

    const contar = campo =>
      etiquetados.filter(r => r[campo] === true).length;

    const neuronal = contar('aciertoModelo');
    const reglas = contar('aciertoReglas');
    const hibrido = contar('aciertoHibrido');

    const actual = n ? neuronal * 100 / n : 0;
    const delta = actual - REFERENCIA;

    const sinPrediccion = registros.filter(
      r => r.modelo === null
    ).length;

    const cambios = registros.filter(
      r => r.reglas !== r.hibrido
    ).length;

    const correcciones = etiquetados.filter(
      r => !r.aciertoReglas && r.aciertoHibrido
    ).length;

    const retrocesos = etiquetados.filter(
      r => r.aciertoReglas && !r.aciertoHibrido
    ).length;

    const grafica = [
      ['Evaluación experimental reportada', REFERENCIA, '#64748b'],
      ['Modelo de dominio integrado', actual, '#2563eb'],
      ['Sistema basado en reglas', n ? reglas * 100 / n : 0, '#a78bfa'],
      ['Sistema híbrido', n ? hibrido * 100 / n : 0, '#0f766e']
    ];

    $('metricas').innerHTML = `
      <div class="headline-metrics">
        <div class="hero-metric">
          <span>Evaluación experimental · dominio</span>
          <strong>${REFERENCIA.toFixed(1)}%</strong>
          <small>Exactitud reportada en el proyecto original</small>
        </div>

        <div class="hero-metric focus">
          <span>Validación funcional · dominio</span>
          <strong>${actual.toFixed(1)}%</strong>
          <small>${neuronal} aciertos de ${n} consultas etiquetadas</small>
        </div>

        <div class="hero-metric">
          <span>Diferencia observada</span>
          <strong>${delta > 0 ? '+' : ''}${delta.toFixed(1)} pp</strong>
          <small>Puntos porcentuales entre evaluaciones distintas</small>
        </div>
      </div>

      <div class="chart" role="img"
           aria-label="Comparación de exactitudes">
        ${grafica.map(([nombre, valor, color]) => `
          <div class="barrow">
            <div class="barlabel">${nombre}</div>
            <div class="bartrack">
              <div class="barfill"
                   style="width:${Math.max(0, Math.min(100, valor))}%;
                          background:${color}">
              </div>
            </div>
            <strong>${valor.toFixed(1)}%</strong>
          </div>
        `).join('')}
      </div>

      <div class="summary-line">
        Se ejecutaron <b>${registros.length} consultas</b>:
        <b>${n} etiquetadas</b> y
        <b>${registros.length - n} exploratorias</b>.

        La comparación principal es
        <b>${REFERENCIA.toFixed(1)}% frente a
        ${actual.toFixed(1)}%</b> para el dominio.

        En esta batería, las reglas obtuvieron
        <b>${reglas}/${n}</b> aciertos y el sistema
        híbrido <b>${hibrido}/${n}</b>.

        Hubo <b>${cambios}</b> cambios de área,
        <b>${correcciones}</b> correcciones de errores
        de reglas, <b>${retrocesos}</b> retrocesos
        y <b>${sinPrediccion}</b> consultas sin
        predicción neuronal.
      </div>
    `;

    $('textoResultado').textContent =
      `El clasificador de dominio registró una exactitud ` +
      `experimental reportada de ${REFERENCIA.toFixed(1)}%. ` +
      `En una batería funcional automatizada posterior a la ` +
      `integración, acertó ${neuronal} de ${n} consultas ` +
      `etiquetadas (${actual.toFixed(1)}%), una diferencia ` +
      `de ${Math.abs(delta).toFixed(1)} puntos porcentuales ` +
      `${delta < 0 ? 'por debajo' : 'por encima'} del valor ` +
      `reportado. Las pruebas emplean conjuntos de preguntas ` +
      `diferentes y no permiten atribuir la diferencia ` +
      `únicamente a la integración.`;

    $('textoDiscusion').textContent =
      `Analicen por qué el modelo de dominio obtuvo ` +
      `${actual.toFixed(1)}% frente al ` +
      `${REFERENCIA.toFixed(1)}% experimental: diferencias ` +
      `entre preguntas, cobertura del vocabulario, balance ` +
      `de categorías y posible diferencia de versión del ` +
      `modelo. Revisen los ${n - neuronal} errores de ` +
      `clasificación, las ${sinPrediccion} consultas sin ` +
      `predicción y los ${correcciones} casos corregidos ` +
      `frente a ${retrocesos} empeorados por el mecanismo ` +
      `híbrido. ¿Qué evidencia permitiría distinguir ` +
      `problemas de generalización de problemas de integración?`;

    $('textoConclusion').textContent =
      `La prueba funcional muestra que el rendimiento ` +
      `observado con nuevas consultas no necesariamente ` +
      `coincide con la exactitud experimental reportada. ` +
      `La integración del clasificador de dominio requiere ` +
      `validación posterior y análisis de errores. ` +
      `En esta batería, el sistema híbrido obtuvo ` +
      `${hibrido}/${n} aciertos ` +
      `(${porcentaje(hibrido, n)}), pero el resultado debe ` +
      `confirmarse con más datos y verificando la versión ` +
      `del modelo. Los clasificadores de tema e intención ` +
      `no fueron evaluados funcionalmente aquí.`;

    $('seccionesResultado').hidden = false;
  }

  function pintarTabla() {
    const filtro = $('filtro').value;

    const visibles = registros.filter(r =>
      filtro === 'todos' ||
      (filtro === 'errores-modelo' &&
        r.aciertoModelo === false) ||
      (filtro === 'errores-reglas' &&
        r.aciertoReglas === false) ||
      (filtro === 'errores-hibrido' &&
        r.aciertoHibrido === false) ||
      (filtro === 'cambios' &&
        r.reglas !== r.hibrido)
    );

    $('resultados').innerHTML = visibles.length
      ? visibles.map(r => `
          <tr>
            <td>${r.numero}</td>
            <td>${escapeHTML(r.grupo)}</td>
            <td>${escapeHTML(r.texto)}</td>
            <td>${escapeHTML(
              r.esperado ?? 'Exploratoria'
            )}</td>
            <td>${escapeHTML(
              r.modelo ?? 'Sin predicción'
            )}</td>
            <td>${
              r.confianza === null
                ? '—'
                : (100 * r.confianza).toFixed(1) + '%'
            }</td>
            <td>${escapeHTML(r.reglas)}</td>
            <td>${escapeHTML(r.hibrido)}</td>
            <td>${indicador(r.aciertoModelo)}</td>
            <td>${indicador(r.aciertoReglas)}</td>
            <td>${indicador(r.aciertoHibrido)}</td>
            <td>${escapeHTML(r.respuesta)}</td>
          </tr>
        `).join('')
      : '<tr><td colspan="12">No hay registros para este filtro.</td></tr>';
  }

  async function ejecutar() {
    $('ejecutar').disabled = true;
    $('descargar').disabled = true;
    $('json').disabled = true;

    estado('Ejecutando consultas…');

    try {
      if (!Clasificador.listo) {
        throw new Error('El modelo neuronal no está cargado.');
      }

      const nuevos = [];

      for (let i = 0; i < casos.length; i++) {
        const c = casos[i];

        // 1. Predicción neuronal
        const pred = await Clasificador.predecir(c.texto);

        // 2. Sistema basado únicamente en reglas
        const rReglas = Asistente.responder(c.texto, null);

        // 3. Sistema híbrido
        const rHibrido = Asistente.responder(c.texto, pred);

        const dominio = pred?.dominio ?? null;

        nuevos.push({
          numero: i + 1,
          grupo: c.grupo,
          texto: c.texto,
          esperado: c.esperado,
          modelo: dominio,
          confianza: pred?.confianza ?? null,
          tokens: pred?.tokens ?? [],
          probabilidades: pred?.probabilidades ?? {},
          reglas: rReglas.area,
          hibrido: rHibrido.area,
          aciertoModelo: acierto(c.esperado, dominio),
          aciertoReglas: acierto(c.esperado, rReglas.area),
          aciertoHibrido: acierto(c.esperado, rHibrido.area),
          respuesta: rHibrido.texto || ''
        });

        if (i % 10 === 0) {
          estado(
            `Ejecutadas ${i + 1} de ${casos.length} consultas…`
          );

          await new Promise(resolve =>
            setTimeout(resolve, 0)
          );
        }
      }

      registros = nuevos;

      pintarMetricas();
      pintarTabla();

      $('descargar').disabled = false;
      $('json').disabled = false;

      estado(
        `Pruebas terminadas: ${registros.length} consultas. ` +
        `Modelo cargado y evaluado.`
      );

    } catch (e) {
      estado('Error durante las pruebas: ' + e.message, true);
      console.error(e);
    } finally {
      $('ejecutar').disabled = false;
    }
  }

  function descargar(nombre, tipo, contenido) {
    const url = URL.createObjectURL(
      new Blob(['\ufeff', contenido], { type: tipo })
    );

    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;

    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function csv() {
    const campos = [
      'numero', 'grupo', 'texto', 'esperado',
      'modelo', 'confianza', 'reglas', 'hibrido',
      'aciertoModelo', 'aciertoReglas',
      'aciertoHibrido', 'respuesta'
    ];

    const celda = valor =>
      '"' + String(valor ?? '').replace(/"/g, '""') + '"';

    const contenido = [
      campos.join(','),
      ...registros.map(r =>
        campos.map(k => celda(r[k])).join(',')
      )
    ].join('\r\n');

    descargar(
      'resultados_pruebas_clinica.csv',
      'text/csv;charset=utf-8',
      contenido
    );
  }

  function json() {
    descargar(
      'resultados_pruebas_clinica.json',
      'application/json;charset=utf-8',
      JSON.stringify({
        fecha: new Date().toISOString(),
        origen: 'Laboratorio de validación de dominio',
        total: registros.length,
        registros
      }, null, 2)
    );
  }

  async function iniciar() {
    try {
      if (typeof SITIO === 'undefined') {
        throw new Error(
          'No se cargó js/contenido.js (SITIO).'
        );
      }

      if (typeof Asistente === 'undefined') {
        throw new Error(
          'No se cargó js/asistente.js.'
        );
      }

      if (typeof Clasificador === 'undefined') {
        throw new Error(
          'No se cargó js/clasificador.js.'
        );
      }

      estado(
        'Cargando TensorFlow.js y los archivos del modelo…'
      );

      const cargado = await Clasificador.cargar();

      if (!cargado || !Clasificador.listo) {
        throw new Error(
          'No se pudo cargar el modelo. Comprueba los archivos ' +
          'de la carpeta modelo y revisa F12 → Consola.'
        );
      }

      estado(
        `Modelo cargado correctamente. ${casos.length} ` +
        `consultas preparadas; listo para ejecutar.`
      );

      $('ejecutar').disabled = false;

    } catch (e) {
      estado(e.message, true);
      console.error(e);
    }
  }

  $('ejecutar').addEventListener('click', ejecutar);
  $('descargar').addEventListener('click', csv);
  $('json').addEventListener('click', json);
  $('filtro').addEventListener('change', pintarTabla);

  iniciar();
})();
