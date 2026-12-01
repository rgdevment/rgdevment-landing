---
title: "Tisty 1.52: más agentes, y un archivo que sueltas se vuelve tarea"
description: "Las skills de Tisty llegan a 17 agentes de IA, cada agente muestra lo que tiene en una fila, tus reglas y skills van donde eliges, y un archivo se vuelve tarea."
release: "1.52.0"
page: mas-agentes-y-un-archivo-se-vuelve-tarea
---

El otro día empezaste en Claude Code, seguiste en Codex y terminaste en Qwen Code. Cada uno conocía cada detalle de su rincón, y ninguno sabía lo que habían hecho los otros. Explicaste el proyecto tres veces.

Después quisiste saber cuál tenía tus reglas y cuál corría los hooks de Tisty. La respuesta estaba repartida en una docena de carpetas ocultas, y solo tú podías revisarlas.

Y mientras tanto, la factura del veterinario seguía en Descargas, esperando que recordaras para qué la guardaste.

**Tisty nació para eso:**

- Diecisiete agentes leen ahora las skills de Tisty, y basta con tres frases para pedirlas.
- Cada agente tiene una fila que dice lo que tiene.
- Una regla o una skill escrita una vez llega a todos tus agentes, o solo adonde elijas.
- Un archivo que sueltas en Tisty se vuelve tarea, con el archivo adjunto.
- Todo queda en tu equipo, en Markdown, sin cuenta, y lo que no puede salir de tu empresa no sale.

Comencé a desarrollar Tisty para resolver un problema personal, y fui viendo que ese problema no era solo mío. Esto es lo que te quería contar.

## Tu agente, sea cual sea

Lucas programa con Windsurf en el trabajo y con OpenCode en casa. Hasta ahora solo algunos agentes sabían trabajar con Tisty, y a los demás Lucas tenía que explicárselo cada vez.

Las skills de Tisty llegan ahora a diecisiete agentes. A Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI y DeepSeek Harness se suman OpenCode, Kilo Code, Factory Droid, Amp, Qwen Code, Roo Code, Windsurf, Devin Desktop, Kiro, Cline y Antigravity. Kimi Code CLI y Mistral Vibe se conectan en un clic desde Configuración › Agentes. OpenClaw y Crush guardan su configuración a su manera, así que su fila te muestra qué agregar.

Los hooks de Tisty llegan a cuatro más: Qwen Code, Factory Droid, Devin Desktop y OpenCode empiezan cada sesión con sus tareas abiertas, y Tisty les recuerda anotar su avance. Qwen Code, Factory Droid y Devin Desktop corren también los hooks que creas tú, y Tisty no toca los que Factory Droid ya traía.

## Tres frases, y el trabajo queda en la tarea

Marisol tiene un trabajo nuevo: pasar el boletín de la tienda a otro proveedor. Le dice a su agente «Planifica esto». El trabajo empieza como una sola tarea con sus pasos, enlazada a los documentos que necesita, en vez de una lista en el chat que mañana ya no está.

A la mañana siguiente pregunta «¿En qué estábamos?». El agente lee lo pendiente, lo atrasado y lo cerrado, y vuelve a la tarea en la que estaba. Solo lee: nada cambia hasta que Marisol lo dice.

A las seis tiene que irse: «Deja esto listo para el próximo agente». El agente anota en la tarea dónde quedó, tan corto que el siguiente sabe qué sigue sin leerlo todo. Si el siguiente es otro agente, Marisol nombra la tarea por su título, y sigue desde ahí.

Las skills que Tisty había dejado antes en tus agentes se van solas cuando llegan las nuevas, con un respaldo, si no las cambiaste. El pedido que ordena lo que guardas se llama ahora tidy; su nombre anterior, consolidate, sigue funcionando en esta versión.

## Una fila por agente, el conjunto de un vistazo

Jaime usa cuatro agentes y nunca supo bien cuál tenía qué. En Configuración › Agentes, cada agente tiene ahora una sola fila que dice lo que tiene de Tisty y cuándo corrieron sus hooks por última vez. Si a uno le falta algo, se ve ahí, no tres menús más abajo.

La primera vez, la bienvenida te pregunta una sola vez si usas agentes, y antes de activar nada te muestra cada archivo que escribiría. Y dos agentes ya no reciben Tisty dos veces:

- **Claude Code con el plugin.** Si el plugin de Tisty ya conecta Claude Code, Tisty no agrega otra conexión, y si quedó una de antes te ofrece quitarla.
- **Gemini CLI con la extensión.** Con la extensión de Tisty instalada, Tisty ya no escribe ahí sus propios hooks, así que no corren dos veces. Si la apagas para tu carpeta de usuario, Tisty vuelve a escribirlos.

## Tus reglas y tus skills, donde elijas

Yisset escribió una skill para revisar contratos, y solo Claude Code la necesita. Ahora la crea desde Agentes y elige para quién es: todos tus agentes, solo Claude Code o solo la carpeta que comparten varios agentes. Antes de crearla, Tisty le muestra cada carpeta que va a escribir. La barra lateral y la ficha de la skill dicen para quién es y qué agentes la leen.

Una regla para todos tus agentes también viaja: «Responde en español» llega a cada agente que lee sus reglas de una carpeta al aplicarla en este equipo. A Codex, DeepSeek Harness y Copilot, un botón además la copia en su propio archivo de reglas, después de mostrar lo que se agrega; para Cursor queda en el portapapeles, lista para pegar.

Y una skill de la carpeta que comparten varios agentes llega a Agentes una sola vez: lo que Yisset cambia en ella vale para todos los que la leen.

## Suelta un archivo, nace una tarea

A Mario le llega en PDF la factura del veterinario de Rina. Antes se iba a Descargas y ahí se quedaba. Ahora Mario la suelta en la barra donde se agregan las tareas y presiona Enter: una tarea, con la factura adjunta. Mario no escribió nada, así que el nombre del archivo es su título, y puede cambiarlo después.

Un archivo que pegas en la página de una tarea también queda adjunto, igual que en un documento. Varios archivos pegados a la vez se leen y se guardan uno por uno, así Tisty usa menos memoria. Funciona igual con un agente o por tu cuenta.

## También en esta versión

- **Una pregunta por turno.** Después de que tu agente sube sus cambios, Tisty le pregunta una sola vez por turno si eso terminó un paso o la tarea, aunque suba varias veces.
- **Una ventana que sigue respondiendo.** Mientras un agente escribe muchos documentos a la vez, Tisty no se traba.
- **Vistas previas más limpias.** La vista previa de una ficha salta las propiedades del documento y nunca se corta en medio de una imagen.

## Pruébalo

Tisty es gratis y lo seguirá siendo, bajo la licencia AGPL-3.0, para Windows y macOS, y se actualiza solo. Si ya lo usas, abre Configuración › Agentes y mira las filas de tus agentes. Si es tu primera vez, la guía de bienvenida empieza contigo y tu agente.

Gracias a quienes me cuentan qué agente usan y adónde Tisty todavía no llega. Sigan contándome.
