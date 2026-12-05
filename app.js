/* =====================================================
   AVENTURA MATEMÁTICA
   Estrategia pedagógica para aprender a sumar
   Grado segundo de primaria
===================================================== */

"use strict";

/* =====================================================
   1. VARIABLES GENERALES
===================================================== */

const $ = (id) => document.getElementById(id);

function escaparHTML(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

const CLAVE_HISTORIAL = "aventura_matematica_historial";

let estudiante = null;
let pruebaActual = null;
let preguntaActual = 0;
let temporizador = null;
let inicioSesion = null;
let tiempoAcumulado = 0;


/* =====================================================
   2. NAVEGACIÓN ENTRE PANTALLAS
===================================================== */

const pantallas = [
    "portada",
    "datosEstudiante",
    "introduccion",
    "percepcion",
    "informacion",
    "procesamiento",
    "cierre",
    "resultados",
    "historial",
    "detalleResultados"
];

function mostrarPantalla(nombre) {

    pantallas.forEach(id => {
        $(id).classList.remove("activa");
    });

    $(nombre).classList.add("activa");

    $("btnInicio").hidden = nombre === "portada";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* =====================================================
   3. ALMACENAMIENTO DEL HISTORIAL
===================================================== */

function obtenerHistorial() {

    try {

        return JSON.parse(
            localStorage.getItem(CLAVE_HISTORIAL) || "[]"
        );

    } catch (error) {

        console.error("Error al leer el historial:", error);

        return [];
    }
}


function guardarHistorial(lista) {

    localStorage.setItem(
        CLAVE_HISTORIAL,
        JSON.stringify(lista)
    );
}


function guardarPrueba() {

    if (!pruebaActual) return;

    const historial = obtenerHistorial();

    const posicion = historial.findIndex(
        prueba => prueba.id === pruebaActual.id
    );

    if (posicion >= 0) {

        historial[posicion] = pruebaActual;

    } else {

        historial.unshift(pruebaActual);
    }

    guardarHistorial(historial);
}


/* =====================================================
   4. FECHAS Y HORAS
===================================================== */

function obtenerFecha() {

    return new Intl.DateTimeFormat("es-CO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }).format(new Date());
}


function obtenerHora() {

    return new Intl.DateTimeFormat("es-CO", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    }).format(new Date());
}


function formatearTiempo(milisegundos) {

    const segundos = Math.floor(milisegundos / 1000);

    const minutos = Math.floor(segundos / 60);

    const segundosRestantes = segundos % 60;

    return (
        String(minutos).padStart(2, "0") +
        ":" +
        String(segundosRestantes).padStart(2, "0")
    );
}


function crearId() {

    return (
        Date.now().toString() +
        Math.random().toString(16).slice(2)
    );
}


/* =====================================================
   5. FUNCIONES ALEATORIAS
===================================================== */

function mezclar(array) {

    const copia = [...array];

    for (let i = copia.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
}


function crearOpciones(correcta, minimo, maximo) {

    const opciones = new Set([correcta]);

    while (opciones.size < 3) {

        const numero =
            Math.floor(Math.random() * (maximo - minimo + 1)) +
            minimo;

        opciones.add(numero);
    }

    return mezclar([...opciones]);
}


/* =====================================================
   6. FORMULARIO DEL ESTUDIANTE
===================================================== */

$("grado").addEventListener("change", () => {

    const esOtro = $("grado").value === "Otro";

    $("campoOtroGrado").hidden = !esOtro;

    $("gradoEspecifico").required = esOtro;
});


$("btnComenzar").addEventListener("click", () => {

    mostrarPantalla("datosEstudiante");
});


$("formEstudiante").addEventListener("submit", (evento) => {

    evento.preventDefault();

    const nombre = $("nombre").value.trim();

    const edad = Number($("edad").value);

    const grado = $("grado").value === "Otro"
        ? $("gradoEspecifico").value.trim()
        : $("grado").value;

    if (!nombre || !edad || !grado) {

        alert("Completa todos los datos del estudiante.");

        return;
    }

    estudiante = {
        nombre,
        edad,
        grado
    };

    const pendiente = obtenerHistorial().find(prueba =>

        prueba.estado === "Pendiente" &&

        prueba.estudiante.nombre.toLowerCase() === nombre.toLowerCase()

    );

    if (pendiente) {

        const continuar = confirm(
            "Existe una prueba pendiente de " +
            nombre +
            ". ¿Deseas continuarla?"
        );

        if (continuar) {

            continuarPrueba(pendiente.id);

            return;
        }
    }

    mostrarPantalla("introduccion");
});


/* =====================================================
   7. INTRODUCCIÓN
   Duración pedagógica: 5 minutos
===================================================== */

$("btnIniciarPercepcion").addEventListener("click", () => {

    mostrarPantalla("percepcion");

    iniciarPercepcion();
});


/* =====================================================
   8. PERCEPCIÓN
   Duración pedagógica: 10 minutos
===================================================== */

function iniciarPercepcion() {

    const numero1 = Math.floor(Math.random() * 5) + 1;

    const numero2 = Math.floor(Math.random() * 5) + 1;

    const correcta = numero1 + numero2;

    const opciones = crearOpciones(correcta, 2, 10);

    $("contenidoPercepcion").innerHTML = `

        <div class="reto-percepcion">

            <h3>🍎 ¡Vamos a contar!</h3>

            <p>
                Hay ${numero1} manzanas y llegan
                ${numero2} más.
                ¿Cuántas manzanas hay en total?
            </p>

            <div class="operacion">
                ${numero1} + ${numero2} = ?
            </div>

            <div class="opciones" id="opcionesPercepcion"></div>

            <div
                id="feedbackPercepcion"
                class="retroalimentacion">
            </div>

            <button
                id="btnContinuarPercepcion"
                class="btn-principal"
                type="button"
                disabled>
                Continuar ➜
            </button>

        </div>
    `;

    let respondida = false;

    opciones.forEach((opcion, indice) => {

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className = "opcion";

        boton.textContent =
            String.fromCharCode(65 + indice) + ". " + opcion;

        boton.addEventListener("click", () => {

            if (respondida) return;

            respondida = true;

            const correctaRespuesta = opcion === correcta;

            boton.classList.add(
                correctaRespuesta ? "correcta" : "incorrecta"
            );

            $("feedbackPercepcion").textContent =
                correctaRespuesta
                    ? "🎉 ¡Excelente! Has observado y sumado correctamente."
                    : "💪 ¡Buen intento! La respuesta correcta es " + correcta + ".";

            $("btnContinuarPercepcion").disabled = false;

        });

        $("opcionesPercepcion").appendChild(boton);

    });

    $("btnContinuarPercepcion").addEventListener("click", () => {

        mostrarPantalla("informacion");
    });
}


/* =====================================================
   9. INFORMACIÓN
   Duración pedagógica: 15 minutos
===================================================== */

$("contenidoInformacion").innerHTML = `

    <div class="leccion">

        <h3>📚 ¿Qué significa sumar?</h3>

        <p>
            Sumar significa juntar o agregar cantidades
            para saber cuántos elementos tenemos en total.
        </p>

        <div class="pasos-suma">

            <div class="paso">🍎 🍎 🍎 = 3</div>

            <div class="paso">➕</div>

            <div class="paso">🍎 🍎 = 2</div>

        </div>

        <div class="pasos-suma">

            <div class="paso">3 + 2 = 5</div>

        </div>

        <h3>✏️ Pasos para realizar una suma</h3>

        <ol>

            <li>Observa el primer número.</li>

            <li>Cuenta hacia adelante las unidades del segundo número.</li>

            <li>El número al que llegas es el resultado.</li>

        </ol>

        <p>
            ¡Ahora estás preparado para resolver
            los diez desafíos matemáticos!
        </p>

    </div>
`;
/* =====================================================
   10. PROCESAMIENTO
   Duración pedagógica: 15 minutos
===================================================== */

$("btnIniciarProcesamiento").addEventListener("click", () => {

    iniciarNuevaPrueba();

});


function crearPregunta() {

    const numero1 = Math.floor(Math.random() * 10) + 1;

    const numero2 = Math.floor(Math.random() * 10) + 1;

    const correcta = numero1 + numero2;

    return {

        numero1,

        numero2,

        correcta,

        opciones: crearOpciones(correcta, 2, 20),

        respuesta: null
    };
}


function crearEvaluacion() {

    return Array.from(
        { length: 10 },
        () => crearPregunta()
    );
}


function iniciarNuevaPrueba() {

    const ahora = Date.now();

    pruebaActual = {

        id: crearId(),

        estudiante: { ...estudiante },

        fecha: obtenerFecha(),

        horaInicio: obtenerHora(),

        horaFinalizacion: "",

        inicioMs: ahora,

        finMs: null,

        tiempoAcumulado: 0,

        sesionInicio: ahora,

        estado: "Pendiente",

        preguntas: crearEvaluacion(),

        ultimaPregunta: 0
    };

    preguntaActual = 0;

    guardarPrueba();

    iniciarReloj();

    mostrarPregunta();

    mostrarPantalla("procesamiento");
}


/* =====================================================
   11. CONTINUAR UNA PRUEBA PENDIENTE
===================================================== */

function continuarPrueba(id) {

    const prueba = obtenerHistorial().find(
        elemento => elemento.id === id
    );

    if (!prueba) {

        alert("No se encontró la prueba.");

        return;
    }

    pruebaActual = prueba;

    estudiante = prueba.estudiante;

    tiempoAcumulado = prueba.tiempoAcumulado || 0;

    pruebaActual.sesionInicio = Date.now();

    preguntaActual = Math.min(
        pruebaActual.ultimaPregunta || 0,
        9
    );

    iniciarReloj();

    mostrarPregunta();

    mostrarPantalla("procesamiento");
}


/* =====================================================
   12. CRONÓMETRO
===================================================== */

function iniciarReloj() {

    detenerReloj();

    actualizarReloj();

    temporizador = setInterval(
        actualizarReloj,
        1000
    );
}


function detenerReloj() {

    if (temporizador !== null) {

        clearInterval(temporizador);

        temporizador = null;
    }
}


function actualizarReloj() {

    if (!pruebaActual) return;

    const tiempoActual =
        pruebaActual.tiempoAcumulado +
        (Date.now() - pruebaActual.sesionInicio);

    $("quizTimer").textContent =
        formatearTiempo(tiempoActual);
}


/* =====================================================
   13. CONTADORES Y PROGRESO
===================================================== */

function calcularEstadisticas() {

    const respondidas = pruebaActual.preguntas.filter(
        pregunta => pregunta.respuesta !== null
    );

    const correctas = respondidas.filter(
        pregunta => pregunta.respuesta === pregunta.correcta
    ).length;

    return {

        respondidas: respondidas.length,

        correctas,

        incorrectas: respondidas.length - correctas,

        puntos: correctas * 10
    };
}


function actualizarEstadisticas() {

    const datos = calcularEstadisticas();

    $("correctCount").textContent = datos.correctas;

    $("wrongCount").textContent = datos.incorrectas;

    $("scoreCount").textContent = datos.puntos;

    $("progressText").textContent =
        "Pregunta " + (preguntaActual + 1) + " de 10";

    $("progressBar").style.width =
        (datos.respondidas * 10) + "%";
}


/* =====================================================
   14. MOSTRAR PREGUNTA
===================================================== */

function mostrarPregunta() {

    const pregunta = pruebaActual.preguntas[preguntaActual];

    $("questionNumber").textContent =
        "Pregunta " + (preguntaActual + 1);

    $("preguntaActual").textContent =
        pregunta.numero1 + " + " +
        pregunta.numero2 + " = ¿?";

    $("quizChoices").innerHTML = "";

    $("quizFeedback").textContent = "";

    pregunta.opciones.forEach((opcion, indice) => {

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className = "opcion";

        boton.textContent =
            String.fromCharCode(65 + indice) + ". " + opcion;

        if (pregunta.respuesta !== null) {

            boton.disabled = true;

            if (opcion === pregunta.correcta) {

                boton.classList.add("correcta");

            } else if (opcion === pregunta.respuesta) {

                boton.classList.add("incorrecta");
            }
        }

        boton.addEventListener("click", () => {

            seleccionarRespuesta(opcion);
        });

        $("quizChoices").appendChild(boton);

    });

    if (pregunta.respuesta !== null) {

        mostrarRetroalimentacion(pregunta);
    }

    $("btnPreguntaAnterior").disabled =
        preguntaActual === 0;

    $("btnPreguntaSiguiente").textContent =
        preguntaActual === 9
            ? "Finalizar ➜"
            : "Siguiente ➜";

    actualizarEstadisticas();
}


/* =====================================================
   15. RESPONDER PREGUNTAS
===================================================== */

function seleccionarRespuesta(respuesta) {

    const pregunta = pruebaActual.preguntas[preguntaActual];

    if (pregunta.respuesta !== null) return;

    pregunta.respuesta = respuesta;

    pruebaActual.ultimaPregunta = preguntaActual;

    guardarPrueba();

    mostrarPregunta();
}


function mostrarRetroalimentacion(pregunta) {

    if (pregunta.respuesta === pregunta.correcta) {

        $("quizFeedback").textContent =
            "🎉 ¡Excelente! ¡Tu respuesta es correcta! Sigue así.";

    } else {

        $("quizFeedback").textContent =
            "💪 ¡Buen intento! Vamos a aprender. " +
            pregunta.numero1 + " + " + pregunta.numero2 +
            " significa comenzar en " + pregunta.numero1 +
            " y contar " + pregunta.numero2 +
            " números más. El resultado es " +
            pregunta.correcta + ".";
    }
}


/* =====================================================
   16. NAVEGACIÓN ENTRE PREGUNTAS
===================================================== */

$("btnPreguntaAnterior").addEventListener("click", () => {

    if (preguntaActual > 0) {

        preguntaActual--;

        pruebaActual.ultimaPregunta = preguntaActual;

        guardarPrueba();

        mostrarPregunta();
    }
});


$("btnPreguntaSiguiente").addEventListener("click", () => {

    if (preguntaActual < 9) {

        preguntaActual++;

        pruebaActual.ultimaPregunta = preguntaActual;

        guardarPrueba();

        mostrarPregunta();

    } else {

        finalizarPrueba();
    }
});


/* =====================================================
   17. GUARDAR Y SALIR
===================================================== */

function guardarYSalir() {

    if (!pruebaActual) return;

    const confirmar = confirm(
        "¿Deseas guardar la prueba y salir? " +
        "Podrás continuarla otro día."
    );

    if (!confirmar) return;

    const tiempoSesion =
        Date.now() - pruebaActual.sesionInicio;

    pruebaActual.tiempoAcumulado += tiempoSesion;

    pruebaActual.sesionInicio = null;

    pruebaActual.estado = "Pendiente";

    pruebaActual.ultimaPregunta = preguntaActual;

    guardarPrueba();

    detenerReloj();

    pruebaActual = null;

    mostrarPantalla("portada");

    alert(
        "Tu prueba quedó guardada como pendiente. " +
        "¡Podrás continuarla otro día!"
    );
}


$("btnGuardarSalir").addEventListener(
    "click",
    guardarYSalir
);


/* =====================================================
   18. FINALIZAR PRUEBA
===================================================== */

function finalizarPrueba() {

    const datos = calcularEstadisticas();

    if (datos.respondidas !== 10) {

        alert(
            "Todavía tienes preguntas sin responder. " +
            "Debes completar las diez preguntas."
        );

        const primeraSinResponder =
            pruebaActual.preguntas.findIndex(
                pregunta => pregunta.respuesta === null
            );

        preguntaActual = primeraSinResponder;

        mostrarPregunta();

        return;
    }

    const ahora = Date.now();

    const tiempoSesion =
        ahora - pruebaActual.sesionInicio;

    pruebaActual.tiempoAcumulado += tiempoSesion;

    pruebaActual.finMs = ahora;

    pruebaActual.horaFinalizacion = obtenerHora();

    pruebaActual.estado = "Completada";

    pruebaActual.sesionInicio = null;

    guardarPrueba();

    detenerReloj();

    mostrarPantalla("cierre");
}


/* =====================================================
   19. CIERRE Y RESULTADOS
===================================================== */

$("btnVerResultados").addEventListener("click", () => {
    mostrarResultados();
    mostrarPantalla("resultados");
});


function mostrarResultados() {

    if (!pruebaActual) return;

    const datos = calcularEstadisticas();

    const porcentaje = datos.correctas * 10;

    $("contenidoResultados").innerHTML = `
        <p>
            <strong>Estudiante:</strong>
            ${escaparHTML(pruebaActual.estudiante.nombre)}
        </p>

        <div class="resumen-resultados">
            <div>
                Respuestas correctas
                <strong>${datos.correctas}</strong>
            </div>

            <div>
                Respuestas incorrectas
                <strong>${datos.incorrectas}</strong>
            </div>

            <div>
                Puntaje
                <strong>${datos.puntos}/100</strong>
            </div>

            <div>
                Porcentaje
                <strong>${porcentaje}%</strong>
            </div>

            <div>
                Estado
                <strong>Completada</strong>
            </div>
        </div>

        <button id="btnDetalleFinal" class="btn-principal" type="button">
            Consultar detalle
        </button>

        <button id="btnHistorialFinal" class="btn-secundario" type="button">
            Ver historial
        </button>

        <button id="btnNuevaAventura" class="btn-secundario" type="button">
            🏠 Regresar al inicio
        </button>
    `;

    $("btnDetalleFinal").addEventListener("click", () => {
        mostrarDetalle(pruebaActual.id);
    });

    $("btnHistorialFinal").addEventListener("click", mostrarHistorial);

    $("btnNuevaAventura").addEventListener("click", () => {
        pruebaActual = null;
        detenerReloj();
        mostrarPantalla("portada");
    });
}


/* =====================================================
   20. HISTORIAL DE PRUEBAS
===================================================== */

function mostrarHistorial() {

    const historial = obtenerHistorial();

    const pantalla = $("historial");

    pantalla.innerHTML = `
        <div class="leccion">
            <h2>📋 Historial de resultados</h2>

            ${
                historial.length === 0
                ? `<p>Aún no hay pruebas registradas.</p>`
                : `
                    <div style="overflow-x:auto;">
                        <table>
                            <thead>
                                <tr>
                                    <th>Estudiante</th>
                                    <th>Fecha</th>
                                    <th>Inicio</th>
                                    <th>Finalización</th>
                                    <th>Correctas</th>
                                    <th>Incorrectas</th>
                                    <th>Puntos</th>
                                    <th>Estado</th>
                                    <th>Detalle</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${historial.map(prueba => {

                                    const respondidas = prueba.preguntas.filter(
                                        p => p.respuesta !== null
                                    );

                                    const correctas = respondidas.filter(
                                        p => p.respuesta === p.correcta
                                    ).length;

                                    const incorrectas =
                                        respondidas.length - correctas;

                                    return `
                                        <tr>
                                            <td>${escaparHTML(prueba.estudiante.nombre)}</td>
                                            <td>${escaparHTML(prueba.fecha)}</td>
                                            <td>${escaparHTML(prueba.horaInicio || "-")}</td>
                                            <td>${escaparHTML(prueba.horaFinalizacion || "-")}</td>
                                            <td>${correctas}</td>
                                            <td>${incorrectas}</td>
                                            <td>${correctas * 10}/100</td>
                                            <td>${escaparHTML(prueba.estado)}</td>
                                            <td>
                                                <button
                                                    class="btn-principal"
                                                    type="button"
                                                    data-detalle="${escaparHTML(prueba.id)}">
                                                    Ver
                                                </button>
                                            </td>
                                        </tr>
                                    `;
                                }).join("")}
                            </tbody>
                        </table>
                    </div>
                `
            }

            <button id="btnVolverPortadaHistorial"
                class="btn-secundario" type="button">
                🏠 Regresar al inicio
            </button>

            <button id="btnDescargarHistorial"
                class="btn-principal" type="button">
                Descargar historial
            </button>

            <button id="btnResultadoGeneral"
                class="btn-principal" type="button">
                📊 Resultado general y nivel de desempeño
            </button>
        </div>
    `;

    mostrarPantalla("historial");

    pantalla.querySelectorAll("[data-detalle]").forEach(boton => {
        boton.addEventListener("click", () => {
            mostrarDetalle(boton.dataset.detalle);
        });
    });

    $("btnVolverPortadaHistorial").addEventListener("click", () => {
        mostrarPantalla("portada");
    });

    $("btnResultadoGeneral").addEventListener(
        "click",
        mostrarResultadoGeneral
    );

    $("btnDescargarHistorial").addEventListener(
        "click",
        descargarHistorial
    );
}
/* =====================================================
   RESULTADO GENERAL Y NIVELES DE DESEMPEÑO
===================================================== */

function mostrarResultadoGeneral() {

    const historial = obtenerHistorial().filter(
        prueba => prueba.estado === "Completada"
    );

    const pantalla = $("historial");

    const niveles = {
        Superior: 0,
        Alto: 0,
        Básico: 0,
        Bajo: 0
    };

    const resultados = historial.map(prueba => {

        const respondidas = prueba.preguntas.filter(
            p => p.respuesta !== null
        );

        const correctas = respondidas.filter(
            p => p.respuesta === p.correcta
        ).length;

        const incorrectas = respondidas.length - correctas;

        const porcentaje = respondidas.length
            ? Math.round(correctas / respondidas.length * 100)
            : 0;

        let nivel;

        if (porcentaje >= 90) {
            nivel = "Superior";
        } else if (porcentaje >= 80) {
            nivel = "Alto";
        } else if (porcentaje >= 60) {
            nivel = "Básico";
        } else {
            nivel = "Bajo";
        }

        niveles[nivel]++;

        return {
            nombre: prueba.estudiante.nombre,
            fecha: prueba.fecha,
            correctas,
            incorrectas,
            puntos: correctas * 10,
            porcentaje,
            nivel
        };
    });

    const total = resultados.length;

    const estudiantes = new Set(
        resultados.map(r => r.nombre.trim().toLowerCase())
    ).size;

    const correctas = resultados.reduce(
        (suma, r) => suma + r.correctas, 0
    );

    const incorrectas = resultados.reduce(
        (suma, r) => suma + r.incorrectas, 0
    );

    const respuestas = correctas + incorrectas;

    const promedio = total
        ? Math.round(
            resultados.reduce((suma, r) => suma + r.porcentaje, 0) / total
        )
        : 0;

    const porcentajeCorrectas = respuestas
        ? Math.round(correctas / respuestas * 100)
        : 0;

    const porcentajeIncorrectas = respuestas
        ? 100 - porcentajeCorrectas
        : 0;

    pantalla.innerHTML = `
        <div class="leccion">

            <h2>📊 Resultado general</h2>

            <p>Desempeño general de las pruebas completadas.</p>

            <div class="resumen-resultados">

                <div>
                    Pruebas completadas
                    <strong>${total}</strong>
                </div>

                <div>
                    Estudiantes evaluados
                    <strong>${estudiantes}</strong>
                </div>

                <div>
                    Promedio general
                    <strong>${promedio}%</strong>
                </div>

                <div>
                    Respuestas correctas
                    <strong>${porcentajeCorrectas}%</strong>
                </div>

                <div>
                    Respuestas incorrectas
                    <strong>${porcentajeIncorrectas}%</strong>
                </div>

            </div>

            <h3>📈 Niveles de desempeño</h3>

            ${Object.entries(niveles).map(([nivel, cantidad]) => {

                const porcentaje = total
                    ? Math.round(cantidad / total * 100)
                    : 0;

                return `
                    <div style="margin:15px 0;">

                        <strong>
                            ${nivel}: ${cantidad} prueba(s)
                        </strong>

                        <div style="background:#e5e7eb;
                            height:18px;
                            border-radius:10px;
                            overflow:hidden;">

                            <div style="width:${porcentaje}%;
                                height:100%;
                                background:#6b9fe8;">
                            </div>

                        </div>

                        <small>${porcentaje}%</small>

                    </div>
                `;
            }).join("")}

            <h3>📋 Resultados individuales</h3>

            <div style="overflow-x:auto;">

                <table>

                    <thead>
                        <tr>
                            <th>Estudiante</th>
                            <th>Fecha</th>
                            <th>Correctas</th>
                            <th>Incorrectas</th>
                            <th>Puntaje</th>
                            <th>Porcentaje</th>
                            <th>Nivel</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${resultados.length
                            ? resultados.map(r => `
                                <tr>
                                    <td>${escaparHTML(r.nombre)}</td>
                                    <td>${escaparHTML(r.fecha)}</td>
                                    <td>${r.correctas}</td>
                                    <td>${r.incorrectas}</td>
                                    <td>${r.puntos}/100</td>
                                    <td>${r.porcentaje}%</td>
                                    <td>${r.nivel}</td>
                                </tr>
                            `).join("")
                            : `
                                <tr>
                                    <td colspan="7">
                                        No hay pruebas completadas.
                                    </td>
                                </tr>
                            `
                        }

                    </tbody>

                </table>

            </div>

            <button id="btnDescargarGeneral"
                class="btn-principal" type="button">
                Descargar informe general
            </button>

            <button id="btnVolverHistorialGeneral"
                class="btn-secundario" type="button">
                Volver al historial
            </button>

        </div>
    `;

    mostrarPantalla("historial");

    $("btnVolverHistorialGeneral").addEventListener(
        "click",
        mostrarHistorial
    );

    $("btnDescargarGeneral").addEventListener("click", () => {

        const filas = [
            [
                "Estudiante",
                "Fecha",
                "Correctas",
                "Incorrectas",
                "Puntaje",
                "Porcentaje",
                "Nivel"
            ]
        ];

        resultados.forEach(r => {

            filas.push([
                r.nombre,
                r.fecha,
                r.correctas,
                r.incorrectas,
                r.puntos,
                r.porcentaje + "%",
                r.nivel
            ]);

        });

        const csv = filas.map(fila => {

            return fila.map(valor => {

                return '"' + String(valor).replace(/"/g, '""') + '"';

            }).join(";");

        }).join(String.fromCharCode(10));

        descargarArchivo(
            "resultado_general_matematica.csv",
            csv
        );
    });
}


/* =====================================================
   21. DETALLE DE RESULTADOS
===================================================== */

// Devuelve la letra A, B o C correspondiente a una opción.
function obtenerLetraOpcion(pregunta, valor) {

    if (
        valor === null ||
        !Array.isArray(pregunta.opciones)
    ) {
        return "";
    }

    const posicion = pregunta.opciones.indexOf(valor);

    return posicion >= 0
        ? String.fromCharCode(65 + posicion)
        : "";
}


function mostrarDetalle(id) {

    const prueba = obtenerHistorial().find(
        item => item.id === id
    );

    if (!prueba) {

        alert("No se encontró el detalle de esta prueba.");

        return;
    }

    const pantalla = $("detalleResultados");

    pantalla.innerHTML = `
        <div class="leccion">

            <h2>📝 Detalle de resultados</h2>

            <p>
                <strong>Estudiante:</strong>
                ${escaparHTML(prueba.estudiante.nombre)}
            </p>

            <p>
                <strong>Fecha:</strong>
                ${escaparHTML(prueba.fecha)}
            </p>

            <p>
                <strong>Estado:</strong>
                ${escaparHTML(prueba.estado)}
            </p>

            <div style="overflow-x:auto;">

                <table>

                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Pregunta</th>
                            <th>Respuesta (estudiante)</th>
                            <th>Correcta</th>
                            <th>Clave</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${prueba.preguntas.map((pregunta, indice) => {

                            const letraRespuesta =
                                obtenerLetraOpcion(
                                    pregunta,
                                    pregunta.respuesta
                                );

                            const letraCorrecta =
                                obtenerLetraOpcion(
                                    pregunta,
                                    pregunta.correcta
                                );

                            const respondida =
                                pregunta.respuesta !== null;

                            const esCorrecta =
                                respondida &&
                                pregunta.respuesta === pregunta.correcta;

                            return `
                                <tr>

                                    <td>${indice + 1}</td>

                                    <td>
                                        ${pregunta.numero1} +
                                        ${pregunta.numero2} = ¿?
                                    </td>

                                    <td>
                                        ${respondida
                                            ? letraRespuesta
                                            : "Sin responder"}
                                    </td>

                                    <td>
                                        ${!respondida
                                            ? "—"
                                            : esCorrecta
                                                ? "✓"
                                                : "✗"}
                                    </td>

                                    <td>${letraCorrecta}</td>

                                </tr>
                            `;

                        }).join("")}

                    </tbody>

                </table>

            </div>

            <button
                id="btnVolverHistorial"
                class="btn-secundario"
                type="button">
                Volver al historial
            </button>

            <button
                id="btnDescargarDetalle"
                class="btn-principal"
                type="button">
                Descargar detalle
            </button>

        </div>
    `;

    mostrarPantalla("detalleResultados");

    $("btnVolverHistorial").addEventListener(
        "click",
        mostrarHistorial
    );

    $("btnDescargarDetalle").addEventListener("click", () => {

        descargarDetalle(prueba);

    });
}


/* =====================================================
   22. DESCARGAR RESULTADOS
===================================================== */

function descargarArchivo(nombre, contenido) {

    const archivo = new Blob(
        ["\uFEFF" + contenido],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download = nombre;

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    URL.revokeObjectURL(url);
}


function descargarHistorial() {

    const historial = obtenerHistorial();

    const filas = [
        [
            "Estudiante",
            "Fecha",
            "Hora de inicio",
            "Hora de finalización",
            "Correctas",
            "Incorrectas",
            "Puntos",
            "Estado"
        ]
    ];

    historial.forEach(prueba => {

        const respondidas = prueba.preguntas.filter(
            p => p.respuesta !== null
        );

        const correctas = respondidas.filter(
            p => p.respuesta === p.correcta
        ).length;

        filas.push([
            prueba.estudiante.nombre,
            prueba.fecha,
            prueba.horaInicio || "",
            prueba.horaFinalizacion || "",
            correctas,
            respondidas.length - correctas,
            correctas * 10,
            prueba.estado
        ]);
    });

    const csv = filas.map(fila =>

        fila.map(valor =>
            `"${String(valor ?? "").replace(/"/g, '""')}"`
        ).join(";")

    ).join("\n");

    descargarArchivo(
        "historial_aventura_matematica.csv",
        csv
    );
}


function descargarDetalle(prueba) {

    const filas = [
        [
            "#",
            "Pregunta",
            "Respuesta (estudiante)",
            "Correcta",
            "Clave"
        ]
    ];

    prueba.preguntas.forEach((pregunta, indice) => {

        const letraRespuesta = obtenerLetraOpcion(
            pregunta,
            pregunta.respuesta
        );

        const letraCorrecta = obtenerLetraOpcion(
            pregunta,
            pregunta.correcta
        );

        const respondida = pregunta.respuesta !== null;

        const esCorrecta =
            respondida &&
            pregunta.respuesta === pregunta.correcta;

        const enunciado =
            pregunta.numero1 + " + " +
            pregunta.numero2 + " = ¿?";

        filas.push([
            indice + 1,
            enunciado,
            respondida ? letraRespuesta : "Sin responder",
            !respondida
                ? "Sin responder"
                : esCorrecta
                    ? "Correcta"
                    : "Incorrecta",
            letraCorrecta
        ]);
    });

    const csv = filas.map(fila =>

        fila.map(valor =>
            '"' + String(valor ?? "").replace(/"/g, '""') + '"'
        ).join(";")

    ).join("\n");

    descargarArchivo("detalle_resultados.csv", csv);
}


/* =====================================================
   23. BOTÓN DE LA CABECERA: REGRESAR AL INICIO
===================================================== */

$("btnInicio").addEventListener("click", () => {

    const evaluacionActiva =
        pruebaActual &&
        pruebaActual.sesionInicio &&
        $("procesamiento").classList.contains("activa");

    if (evaluacionActiva) {

        guardarYSalir();

        return;
    }

    detenerReloj();

    mostrarPantalla("portada");
});


/* =====================================================
   24. ACCESO AL HISTORIAL DESDE LA PORTADA
===================================================== */

const portada = $("portada");

if (portada && !$("btnHistorialPortada")) {

    const botonHistorialPortada = document.createElement("button");

    botonHistorialPortada.id = "btnHistorialPortada";

    botonHistorialPortada.type = "button";

    botonHistorialPortada.className = "btn-secundario";

    botonHistorialPortada.textContent = "📋 Consultar historial";

    botonHistorialPortada.addEventListener("click", () => {

        mostrarHistorial();

    });

    portada.appendChild(botonHistorialPortada);
}