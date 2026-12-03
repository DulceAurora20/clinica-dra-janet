const fs = require("fs");
const path = require("path");

// ============================================
// PASO 2 - NORMALIZACION
// ============================================

const rutaEntrada = path.join(
    __dirname,
    "..",
    "datos",
    "dataset.csv"
);

const rutaSalida = path.join(
    __dirname,
    "..",
    "datos",
    "dataset_normalizado.csv"
);

// Leer archivo
let contenido = fs.readFileSync(rutaEntrada, "utf8");

// Eliminar BOM UTF-8
contenido = contenido.replace(/^\uFEFF/, "");

// Separar líneas
const lineas = contenido
    .split(/\r?\n/)
    .filter(linea => linea.trim() !== "");

// --------------------------------------------
// FUNCION PARA NORMALIZAR
// --------------------------------------------

function normalizar(texto) {

    return texto
        .toLowerCase()                    // Minúsculas
        .normalize("NFD")                 // Separar acentos
        .replace(/[\u0300-\u036f]/g, "")  // Eliminar acentos
        .replace(/[¿?¡!.,;:()"']/g, "")   // Eliminar signos
        .replace(/\s+/g, " ")             // Espacios repetidos
        .trim();                           // Espacios extremos
}


// Encabezado del nuevo CSV
let salida = `"pregunta","dominio"\n`;

let procesadas = 0;

console.log("NORMALIZANDO DATASET");
console.log("============================================");
console.log();


// Recorrer registros
for (let i = 1; i < lineas.length; i++) {

    const coincidencia = lineas[i].match(
        /^"(.*)","([^"]*)"$/
    );

    if (!coincidencia) {
        console.log("Registro no reconocido:");
        console.log(lineas[i]);
        continue;
    }

    const preguntaOriginal = coincidencia[1];
    const dominio = coincidencia[2];

    const preguntaNormalizada =
        normalizar(preguntaOriginal);

    procesadas++;

    // Mostrar los primeros 5 ejemplos
    if (procesadas <= 5) {

        console.log("ORIGINAL:");
        console.log(preguntaOriginal);

        console.log();

        console.log("NORMALIZADA:");
        console.log(preguntaNormalizada);

        console.log();
        console.log("--------------------------------------------");
    }

    salida += `"${preguntaNormalizada}","${dominio}"\n`;
}


// Guardar nuevo CSV
fs.writeFileSync(
    rutaSalida,
    salida,
    "utf8"
);


console.log();
console.log("Preguntas procesadas:");
console.log(procesadas);

console.log();

console.log("Archivo generado:");
console.log(rutaSalida);

console.log();

console.log("PASO 2 COMPLETADO");