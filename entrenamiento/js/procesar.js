const fs = require("fs");
const path = require("path");

const rutaDataset = path.join(
    __dirname,
    "..",
    "datos",
    "dataset.csv"
);

console.log("Ruta del dataset:");
console.log(rutaDataset);
console.log();

if (!fs.existsSync(rutaDataset)) {
    console.error("ERROR: No se encontro el dataset.");
    process.exit(1);
}

const contenido = fs.readFileSync(rutaDataset, "utf8");

const lineas = contenido
    .split(/\r?\n/)
    .filter(linea => linea.trim() !== "");

console.log("Dataset cargado correctamente.");
console.log();

console.log("Cantidad de lineas encontradas:");
console.log(lineas.length);

console.log();
console.log("Encabezado:");
console.log(lineas[0]);

console.log();
console.log("Primeros 5 registros:");
console.log("--------------------------------------------");

for (let i = 1; i <= 5 && i < lineas.length; i++) {
    console.log(lineas[i]);
}

console.log("--------------------------------------------");
console.log();
console.log("PASO 1 COMPLETADO");