const tf = require("@tensorflow/tfjs");

const {
    X,
    y,
    vocabulario,
    dominios
} = require("./vectorizar");

const tensorX = tf.tensor2d(X);
const tensorY = tf.tensor2d(y);

const modelo = tf.sequential();

modelo.add(
    tf.layers.dense({
        inputShape: [vocabulario.length],
        units: 32,
        activation: "relu"
    })
);

modelo.add(
    tf.layers.dense({
        units: 16,
        activation: "relu"
    })
);

modelo.add(
    tf.layers.dense({
        units: dominios.length,
        activation: "softmax"
    })
);

modelo.compile({
    optimizer: "adam",
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"]
});

async function entrenar() {

    await modelo.fit(
        tensorX,
        tensorY,
        {
            epochs: 50,
            batchSize: 8,
            shuffle: true,

            callbacks: {
                onEpochEnd: (epoch, logs) => {

                    const precision =
                        logs.acc ??
                        logs.accuracy ??
                        0;

                    console.log(
                        "Epoca:",
                        epoch + 1,
                        "| Perdida:",
                        logs.loss.toFixed(4),
                        "| Precision:",
                        precision.toFixed(4)
                    );

                }
            }
        }
    );

    tensorX.dispose();
    tensorY.dispose();

    // Evalua con la prueba y guarda el modelo en entrenamiento/modelo/
    await require("./guardar_modelo").evaluarYGuardar(tf, modelo, "red mejorada");
}

entrenar();