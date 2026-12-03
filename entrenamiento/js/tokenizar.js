const fs = require("fs");
const path = require("path");

// ============================================
// PASO 3 - TOKENIZACION
// ============================================

const rutaEntrada = path.join(
    __dirname,
    "..",
    "datos",
    "dataset_normalizado.csv"
);

const rutaSalida = path.join(
    __dirname,
    "..",
    "datos",
    "dataset_tokens.json"
);

// Leer dataset normalizado
let contenido = fs.readFileSync(rutaEntrada, "utf8");

// Eliminar BOM si existiera
contenido = contenido.replace(/^\uFEFF/, "");

// Separar líneas
const lineas = contenido
    .split(/\r?\n/)
    .filter(linea => linea.trim() !== "");


// ============================================
// FUNCION TOKENIZAR
// ============================================

function tokenizar(texto) {

    return texto
        .split(" ")
        .filter(token => token !== "");
}


// Aquí guardaremos todos los registros
const datasetTokens = [];

let procesadas = 0;

console.log("TOKENIZANDO DATASET");
console.log("============================================");
console.log();


for (let i = 1; i < lineas.length; i++) {

    const coincidencia = lineas[i].match(
        /^"(.*)","([^"]*)"$/
    );

    if (!coincidencia) {

        console.log("Registro no reconocido:");
        console.log(lineas[i]);

        continue;
    }

    const pregunta = coincidencia[1];
    const dominio = coincidencia[2];

    const tokens = tokenizar(pregunta);

    procesadas++;


    // Guardar resultado
    datasetTokens.push({

        pregunta: pregunta,

        tokens: tokens,

        dominio: dominio

    });


    // Mostrar primeros 5 ejemplos
    if (procesadas <= 5) {

        console.log("PREGUNTA:");
        console.log(pregunta);

        console.log();

        console.log("TOKENS:");
        console.log(tokens);

        console.log();

        console.log(
            "Cantidad de tokens:",
            tokens.length
        );

        console.log("--------------------------------------------");
    }
}


// Guardar JSON
fs.writeFileSync(
    rutaSalida,
    JSON.stringify(datasetTokens, null, 2),
    "utf8"
);


console.log();
console.log("Preguntas tokenizadas:");
console.log(procesadas);

console.log();

console.log("Archivo generado:");
console.log(rutaSalida);

console.log();

console.log("PASO 3 COMPLETADO");