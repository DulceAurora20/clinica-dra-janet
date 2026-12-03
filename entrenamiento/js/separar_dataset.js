const fs = require("fs");
const path = require("path");

const rutaDataset = path.join(__dirname, "..", "datos", "dataset_limpio.json");
const carpetaEntrenamiento = path.join(__dirname, "..", "entrenamiento");
const carpetaPrueba = path.join(__dirname, "..", "prueba");

const dataset = JSON.parse(fs.readFileSync(rutaDataset, "utf8"));
const dominios = ["servicios", "casos", "nosotros", "contacto"];

function mezclar(datos) {
    const copia = [...datos];

    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
}

const entrenamiento = [];
const prueba = [];

for (const dominio of dominios) {
    const registros = dataset.filter(r => r.dominio === dominio);
    const mezclados = mezclar(registros);

    const corte = Math.floor(mezclados.length * 0.80);

    entrenamiento.push(...mezclados.slice(0, corte));
    prueba.push(...mezclados.slice(corte));
}

fs.mkdirSync(carpetaEntrenamiento, { recursive: true });
fs.mkdirSync(carpetaPrueba, { recursive: true });

fs.writeFileSync(
    path.join(carpetaEntrenamiento, "dataset_entrenamiento.json"),
    JSON.stringify(mezclar(entrenamiento), null, 2)
);

fs.writeFileSync(
    path.join(carpetaPrueba, "dataset_prueba.json"),
    JSON.stringify(mezclar(prueba), null, 2)
);

console.log("Dataset original:", dataset.length);
console.log("Entrenamiento:", entrenamiento.length);
console.log("Prueba:", prueba.length);