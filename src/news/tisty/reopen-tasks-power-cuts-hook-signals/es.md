---
title: "¿Se cortó la luz a mitad de una tarea? Tu agente sigue — Tisty 1.58"
description: "Se corta la luz a mitad de una tarea y tu agente sigue como si nada. Si un trabajo cerrado resulta fallido, te pide reabrirlo. Gratis y local."
release: "1.58.0"
page: reabrir-tareas-cortes-de-luz-senales-hooks
cover: ./diary.webp
shows: "El Diario en Tisty, abierto en noviembre de 2026: entradas breves de cada día con las tareas cerradas ese día, y los meses del año en la barra lateral, con la interfaz en inglés"
---

Es tarde y tu agente va por la mitad de la semana. Ya cerró dos tareas, dejó una nota en una tercera y está escribiendo el siguiente paso de una cuarta. Te levantas a preparar un té.

La luz de la cocina parpadea. El refrigerador se calla y vuelve a zumbar. Dos segundos, nada más. De vuelta en el escritorio, la pantalla está negra y el equipo está arrancando.

Esta parte la conoces. El error que hay que leer dos veces, la sesión que hay que rearmar, los diez minutos de «¿en qué íbamos?».

Abres tu agente y escribes: sigue. Y sigue. La misma tarea, el mismo paso, como si nada. Una línea te dice, una sola vez, que Tisty apartó un cambio que el corte dejó a medias. Eso es todo.

Esa tormenta de dos segundos es el corazón de Tisty 1.58: una versión sobre lo que pasa después de que algo sale mal.

**Lo esencial**

- **Un corte de luz ya no deja a tu agente sin Tisty.** El cambio a medias se aparta y el trabajo sigue.
- **Una tarea cerrada puede volver, si tú lo dices.** Tu agente lo pide con su motivo y tú respondes con un botón.
- **La propuesta de un hook te dice qué agrega.** Red, una descarga que se ejecuta, credenciales o un secreto, nombrados antes de que apruebes.

¿Recién llegas? Tisty es un solo lugar para tus tareas, notas y documentos, para ti y para el agente de IA con el que trabajas. [Empieza por la portada](/es/).

## Sigue trabajando tras un corte de luz

Tisty escribe cada cambio como una línea más al final de un registro en tu equipo. Si el equipo o Tisty se detiene mientras se escribe esa línea, puede quedar cortada por la mitad.

Antes de esta versión, esa media línea podía dejar a tu agente sin Tisty justo cuando lo necesitabas de vuelta. Ahora Tisty la aparta antes de leer nada, todo lo demás se lee como antes y tu agente sigue trabajando.

Te enteras una sola vez: te lo dice la ventana, o el agente que llama después. Ninguna alarma que vuelva cada mañana.

Esa media línea puede guardar palabras del cambio, como el título de una tarea, así que se trata como algo tuyo. Se queda en este equipo, nunca va a un respaldo ni se sincroniza, y Tisty la borra 30 días después de apartar la última. La [guía de privacidad](/es/ayuda/privacidad/#qué-se-guarda) dice exactamente dónde queda.

> Preferiría que nunca notaras esta parte de la versión. Si la notas, será la noche en que te ahorre diez minutos y un mal rato.

## Pide reabrir una tarea que se cerró antes de tiempo

Jaime cerró «Mover el boletín al servidor nuevo» el martes. El agente dijo que estaba listo, las pruebas pasaron y Jaime lo confirmó. El jueves en la mañana, el primer envío programado nunca salió.

Hasta ahora el agente solo podía abrir una tarea nueva y dejar la historia de la primera en el archivo. Ahora puede pedirle a Jaime que reabra la misma, y decirle por qué.

La tarea sigue cerrada mientras espera. Vuelve a su lista en **Por confirmar**, con el motivo y dos respuestas: **Reabrir** o **Dejarla cerrada**. Es el mismo gesto con el que ya confirmas un final, así que no hay nada nuevo que aprender.

> [!NOTE]
> Reabrir sigue siendo tuyo. El agente pide, tú decides, y el historial de la tarea guarda la petición y tu respuesta. Otro trabajo, aunque se parezca, sigue siendo una tarea nueva.

Si Jaime la reabre, el agente suma los pasos que faltaban y la da por hecha otra vez, con todo lo del martes a la vista. Si la deja cerrada, se queda en el archivo y nada más cambia. La [guía de lo que puede hacer un agente](/es/ayuda/que-puede-hacer-un-agente/#pedir-reabrir-una-tarea-cerrada) cuenta los pocos casos en que no puede pedirlo.

Sirve también fuera del código. Si tu agente pidió hora al veterinario para Rina, cerró la tarea y luego ve que la clínica canceló, puede pedirte reabrir esa misma tarea en vez de empezar de cero.

## Mira lo que agrega la propuesta de un hook antes de aprobarla

Los hooks son esos scripts pequeños que apruebas una vez y que corren alrededor de tus agentes, como una revisión antes de que escriban un archivo. Tu agente puede proponer un cambio a uno, y esa propuesta espera tu sí en la ficha del hook.

Imagina una propuesta que parece un orden de dos líneas, y una de esas líneas sale a internet. Ahora la ficha la compara con el script que ya corres y nombra lo que suma: habla con la red, baja algo y lo ejecuta, lee donde se guardan credenciales o parece contener un secreto.

Si no suma nada, no dice nada. Eso no es una promesa de seguridad, solo una cosa menos que leer línea por línea. La [guía de hooks](/es/ayuda/hooks-y-skills/#cómo-ha-corrido) explica cada señal y cómo pesa en la nota de un hook.

Y cuando sacas un hook que trajiste de un agente, Tisty pregunta si vuelve a poner la entrada que reemplazó. El No ahora dice lo que hace, **No, dejarlo sin este script**, en vez de dejarte adivinando.

Si te perdiste cómo empezaron los hooks y la lista Por confirmar, la [noticia de la 1.51](/es/noticias/tisty-1-51-tu-agente-trabaja-tu-decides/) lo cuenta desde el principio.

## Menos tropiezos para tu agente

Casi todo lo demás pasa donde tu agente habla con Tisty. No lo vas a ver, pero lo vas a notar en sesiones que fluyen mejor.

Tu agente ya no abre una segunda tarea para la misma fuente porque una copia del enlace tenía barra al final, otras mayúsculas o un ancla: encuentra la tarea que ya existe. Cuando dos sesiones comparten una tarea, solo la que la lleva marca pasos y la da por hecha, y las demás dejan notas en su paso, así el registro cuenta una sola historia.

Cuando Tisty rechaza una llamada, ya no devuelve entero un texto largo, ni dice que tú escribiste lo que hizo otra sesión. Si una tarea tiene el mismo paso dos veces, marca el que sigue abierto. Las notas se leen hasta 4000 caracteres, y el tope de 500 documentos ya no existe.

Dos detalles para ti: un daño en el historial se nombra en palabras simples, sin la ruta de una carpeta, y la línea de la bienvenida en Configuración ahora dice qué vuelve a preguntar: idioma, dónde van tus copias, tu alias y tus agentes.

## Pruébalo

Las tormentas van a seguir llegando, y los agentes van a seguir cerrando cosas un poco antes de tiempo. Tisty 1.58 no evita ninguna de las dos. Hace más tranquilo el minuto que viene después, para que un corte de luz o un «listo» prematuro te cueste una línea que leer y no una noche.

Tisty es gratis y lo seguirá siendo, bajo la licencia AGPL-3.0. Funciona en Windows y macOS, no pide cuenta, guarda tu trabajo en Markdown en tu equipo y se actualiza solo si lo permites. Si recién empiezas, te recibe una guía de bienvenida corta. [Descárgalo aquí](/es/#install).

¿Qué fue lo último que se rompió en el peor momento posible? Cuéntamelo: puede que dé forma a la próxima versión.
