const fs = require("fs");
const path = require("path");

// ============================================
// GUARDAR EL MODELO ENTRENADO PARA LA PAGINA
// ============================================
// Crea la carpeta entrenamiento/modelo/ con:
//   modelo.json       -> arquitectura de la red
//   pesos.bin         -> pesos aprendidos
//   vocabulario.json  -> posicion de cada palabra
//   dominios.json     -> orden de las respuestas de la red
// Esa carpeta completa es la que se copia a la pagina.

async function guardarModelo(tf, modelo, nombre) {

    const carpeta = path.join(__dirname, "..", "modelo");
    fs.mkdirSync(carpeta, { recursive: true });

    // tfjs "puro" no escribe archivos por si solo, por eso
    // usamos un manejador de guardado propio.

    await modelo.save(
        tf.io.withSaveHandler(async artefactos => {

            const modeloJSON = {
                modelTopology: artefactos.modelTopology,
                format: artefactos.format,
                generatedBy: artefactos.generatedBy,
                convertedBy: artefactos.convertedBy,
                weightsManifest: [{
                    paths: ["pesos.bin"],
                    weights: artefactos.weightSpecs
                }]
            };

            fs.writeFileSync(
                path.join(carpeta, "modelo.json"),
                JSON.stringify(modeloJSON),
                "utf8"
            );

            fs.writeFileSync(
                path.join(carpeta, "pesos.bin"),
                Buffer.from(artefactos.weightData)
            );

            return { modelArtifactsInfo: { dateSaved: new Date(), modelTopologyType: "JSON" } };
        })
    );

    const { vocabulario, dominios } = require("./vectorizar");

    fs.writeFileSync(path.join(carpeta, "vocabulario.json"), JSON.stringify(vocabulario), "utf8");
    fs.writeFileSync(path.join(carpeta, "dominios.json"), JSON.stringify(dominios), "utf8");

    console.log();
    console.log("============================================");
    console.log("MODELO GUARDADO (" + nombre + ")");
    console.log("Carpeta: entrenamiento/modelo/");
    console.log("  modelo.json, pesos.bin, vocabulario.json, dominios.json");
}

// Precision con las preguntas de PRUEBA (que la red nunca vio al entrenar)

function evaluarPrueba(tf) {

    const { XPrueba, yPrueba } = require("./vectorizar");

    const entradas = tf.tensor2d(XPrueba);
    const reales = yPrueba.map(v => v.indexOf(1));

    return { entradas, reales };
}

async function evaluarYGuardar(tf, modelo, nombre) {

    const { entradas, reales } = evaluarPrueba(tf);

    const predicciones = modelo.predict(entradas).argMax(1).arraySync();

    entradas.dispose();

    let aciertos = 0;

    predicciones.forEach((p, i) => { if (p === reales[i]) aciertos++; });

    console.log();
    console.log("EVALUACION CON EL CONJUNTO DE PRUEBA");
    console.log("--------------------------------------------");
    console.log("Aciertos:", aciertos, "de", reales.length);
    console.log("Precision de prueba:", (aciertos / reales.length).toFixed(4));

    await guardarModelo(tf, modelo, nombre);
}

module.exports = { guardarModelo, evaluarYGuardar };
