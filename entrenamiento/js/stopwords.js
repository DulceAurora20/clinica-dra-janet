const fs = require("fs");
const path = require("path");


// ============================================
// 1. ARCHIVOS DE ENTRADA Y SALIDA
// ============================================

const entrada = path.join(
    __dirname,
    "..",
    "datos",
    "dataset_tokens.json"
);

const salida = path.join(
    __dirname,
    "..",
    "datos",
    "dataset_limpio.json"
);


// ============================================
// 2. LISTA DE STOPWORDS
// ============================================

// Lista controlada para nuestro proyecto.
// No eliminamos todas las palabras interrogativas,
// porque algunas pueden ayudar a distinguir dominios.

const stopwords = new Set([
    "a",
    "al",
    "de",
    "del",
    "el",
    "la",
    "las",
    "los",
    "un",
    "una",
    "unos",
    "unas",
    "y",
    "o",
    "en",
    "por",
    "para",
    "con",
    "se",
    "su",
    "sus",
    "es",
    "son"
]);


// ============================================
// 3. LEER EL DATASET TOKENIZADO
// ============================================

if (!fs.existsSync(entrada)) {

    console.error(
        "ERROR: No se encontro dataset_tokens.json"
    );

    process.exit(1);
}


const dataset = JSON.parse(
    fs.readFileSync(
        entrada,
        "utf8"
    )
);


// ============================================
// 4. ELIMINAR STOPWORDS
// ============================================

const resultado = dataset.map(registro => {

    const tokensLimpios =
        registro.tokens.filter(
            token => !stopwords.has(token)
        );


    return {

        pregunta:
            registro.pregunta,

        tokens:
            tokensLimpios,

        dominio:
            registro.dominio

    };

});


// ============================================
// 5. MOSTRAR EJEMPLOS
// ============================================

console.log();
console.log("ELIMINACION DE STOPWORDS");
console.log("====================================");


for (
    let i = 0;
    i < 5 && i < dataset.length;
    i++
) {

    console.log();
    console.log("PREGUNTA:");
    console.log(
        dataset[i].pregunta
    );

    console.log();

    console.log("ANTES:");
    console.log(
        dataset[i].tokens
    );

    console.log("DESPUES:");
    console.log(
        resultado[i].tokens
    );

    console.log(
        "------------------------------------"
    );

}


// ============================================
// 6. GUARDAR DATASET LIMPIO
// ============================================

fs.writeFileSync(

    salida,

    JSON.stringify(
        resultado,
        null,
        2
    ),

    "utf8"

);


// ============================================
// 7. RESUMEN
// ============================================

console.log();
console.log("====================================");
console.log("PROCESO TERMINADO");
console.log("====================================");

console.log(
    "Registros procesados:",
    resultado.length
);

console.log(
    "Stopwords utilizadas:",
    stopwords.size
);

console.log();

console.log(
    "Archivo generado:"
);

console.log(
    "datos/dataset_limpio.json"
);
