const fs = require("fs");
const path = require("path");

const entrada = path.join(
    __dirname, "..", "entrenamiento", "dataset_entrenamiento.json"
);

const salida = path.join(
    __dirname, "..", "datos", "vocabulario.json"
);

const dataset = JSON.parse(
    fs.readFileSync(entrada, "utf8")
);

const palabras = new Set();

dataset.forEach(registro => {

    registro.tokens.forEach(token => {

        const palabra = token.trim();

        if (palabra !== "") {
            palabras.add(palabra);
        }

    });

});

const vocabulario = Array.from(palabras).sort();

fs.writeFileSync(
    salida,
    JSON.stringify(vocabulario, null, 2),
    "utf8"
);

console.log("Preguntas de entrenamiento:", dataset.length);
console.log("Palabras unicas:", vocabulario.length);
console.log("Dimension de entrada del modelo:", vocabulario.length);