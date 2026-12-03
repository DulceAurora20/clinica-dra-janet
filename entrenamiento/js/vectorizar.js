const fs = require("fs");
const path = require("path");


// ============================================
// 1. ARCHIVOS DE ENTRADA Y SALIDA
// ============================================

const rutaEntrenamiento = path.join(__dirname, "..", "entrenamiento", "dataset_entrenamiento.json");
const rutaPrueba        = path.join(__dirname, "..", "prueba", "dataset_prueba.json");
const rutaVocabulario   = path.join(__dirname, "..", "datos", "vocabulario.json");

const salidaEntrenamiento = path.join(__dirname, "..", "datos", "vectores_entrenamiento.json");
const salidaPrueba        = path.join(__dirname, "..", "datos", "vectores_prueba.json");

const dominios = ["servicios", "casos", "nosotros", "contacto"];


// ============================================
// 2. LEER ARCHIVOS (con mensajes claros)
// ============================================

function leerJSON(ruta, pasoPrevio) {

    if (!fs.existsSync(ruta)) {
        console.error("ERROR: No se encontro " + path.relative(path.join(__dirname, ".."), ruta));
        console.error("Ejecuta primero " + pasoPrevio);
        process.exit(1);
    }

    try {
        return JSON.parse(fs.readFileSync(ruta, "utf8"));
    } catch (error) {
        console.error("ERROR: No se pudo leer " + path.basename(ruta));
        console.error(error.message);
        process.exit(1);
    }
}

const dataset      = leerJSON(rutaEntrenamiento, "separar_dataset.bat");
const datasetPrueba = leerJSON(rutaPrueba, "separar_dataset.bat");
const vocabulario  = leerJSON(rutaVocabulario, "vocabulario.bat");


// ============================================
// 3. MAPA PALABRA -> POSICION
// ============================================

// El mapa evita recorrer todo el vocabulario por cada token.

const indicePalabra = new Map();

vocabulario.forEach((palabra, posicion) => {
    indicePalabra.set(palabra, posicion);
});


// ============================================
// 4. FUNCIONES DE VECTORIZACION
// ============================================

// Bag of Words binario: 1 si la palabra aparece, 0 si no.
// Las palabras que NO estan en el vocabulario (solo pueden
// aparecer en prueba) se ignoran y se cuentan aparte.

function vectorizarPregunta(tokens) {

    const vector = new Array(vocabulario.length).fill(0);

    let desconocidas = 0;

    tokens.forEach(token => {

        const posicion = indicePalabra.get(token);

        if (posicion !== undefined) {
            vector[posicion] = 1;
        } else {
            desconocidas++;
        }

    });

    return { vector, desconocidas };
}

// One-Hot Encoding: servicios [1,0,0,0], casos [0,1,0,0], ...

function vectorizarDominio(dominio) {

    const vector = new Array(dominios.length).fill(0);

    const posicion = dominios.indexOf(dominio);

    if (posicion === -1) {
        throw new Error("Dominio desconocido: " + dominio);
    }

    vector[posicion] = 1;

    return vector;
}

function vectorizarConjunto(registros, nombre) {

    const X = [];
    const y = [];

    let desconocidas = 0;
    let vacias = 0;

    registros.forEach((registro, indice) => {

        if (!Array.isArray(registro.tokens)) {
            throw new Error(nombre + ": el registro " + (indice + 1) + " no contiene tokens.");
        }

        const resultado = vectorizarPregunta(registro.tokens);

        if (!resultado.vector.includes(1)) {
            vacias++;
        }

        desconocidas += resultado.desconocidas;

        X.push(resultado.vector);
        y.push(vectorizarDominio(registro.dominio));

    });

    return { X, y, desconocidas, vacias };
}


// ============================================
// 5. VECTORIZAR ENTRENAMIENTO Y PRUEBA
// ============================================

// Ambos conjuntos usan el MISMO vocabulario (el de entrenamiento),
// asi cada posicion significa lo mismo en los dos.

const entrenamiento = vectorizarConjunto(dataset, "entrenamiento");
const prueba        = vectorizarConjunto(datasetPrueba, "prueba");

const X = entrenamiento.X;
const y = entrenamiento.y;

const XPrueba = prueba.X;
const yPrueba = prueba.y;


// ============================================
// 6. INFORME Y ARCHIVOS (solo al ejecutar este archivo)
// ============================================

function contarPorDominio(registros) {

    const conteo = {};

    dominios.forEach(d => { conteo[d] = 0; });
    registros.forEach(r => { conteo[r.dominio]++; });

    return conteo;
}

if (require.main === module) {

    console.log();
    console.log("VECTORIZACION DEL DATASET");
    console.log("============================================");
    console.log();

    console.log("Vocabulario:", vocabulario.length, "palabras");
    console.log("Dominios:", dominios.join(", "));
    console.log();

    console.log("ENTRENAMIENTO");
    console.log("Preguntas:", X.length);
    console.log("Forma de X:", [X.length, vocabulario.length]);
    console.log("Forma de y:", [y.length, dominios.length]);
    console.log("Preguntas por dominio:", contarPorDominio(dataset));
    console.log("Preguntas sin ninguna palabra conocida:", entrenamiento.vacias);
    console.log();

    console.log("PRUEBA");
    console.log("Preguntas:", XPrueba.length);
    console.log("Forma de X:", [XPrueba.length, vocabulario.length]);
    console.log("Forma de y:", [yPrueba.length, dominios.length]);
    console.log("Preguntas por dominio:", contarPorDominio(datasetPrueba));
    console.log("Preguntas sin ninguna palabra conocida:", prueba.vacias);
    console.log("Palabras de prueba fuera del vocabulario (ignoradas):", prueba.desconocidas);
    console.log();

    // Ejemplo para la bitacora: una pregunta y sus posiciones activas

    const ejemplo = dataset[0];
    const activas = [];

    X[0].forEach((valor, posicion) => {
        if (valor === 1) { activas.push(posicion + " (" + vocabulario[posicion] + ")"); }
    });

    console.log("EJEMPLO (primera pregunta de entrenamiento)");
    console.log("--------------------------------------------");
    console.log("Pregunta:", ejemplo.pregunta || ejemplo.texto || "(sin texto)");
    console.log("Tokens:", ejemplo.tokens.join(", "));
    console.log("Posiciones con valor 1:", activas.join(", "));
    console.log("Dominio:", ejemplo.dominio, "->", JSON.stringify(y[0]));
    console.log();

    fs.writeFileSync(salidaEntrenamiento, JSON.stringify({ dominios, X, y }), "utf8");
    fs.writeFileSync(salidaPrueba, JSON.stringify({ dominios, X: XPrueba, y: yPrueba }), "utf8");

    console.log("============================================");
    console.log("Archivos generados:");
    console.log("datos/vectores_entrenamiento.json");
    console.log("datos/vectores_prueba.json");
}


// ============================================
// 7. EXPORTAR PARA entrenar.js
// ============================================

module.exports = {
    X,
    y,
    XPrueba,
    yPrueba,
    vocabulario,
    dominios
};
