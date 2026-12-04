---
title: "Elige el navegador según parte de la URL — tabear 2.16"
description: "Dos empresas en un mismo sitio, dos navegadores: las reglas ya miran cómo empieza, termina o qué contiene un enlace, y los navegadores de la Store salen solos."
release: "2.16.0"
page: reglas-por-parte-de-la-url
cover: ./reglas.webp
shows: "Pantalla de reglas de tabear con reglas para Teams, Slack y varios sitios, cada una hacia su navegador y perfil, junto a la frase Configúralo una vez, no elijas dos veces"
---

Trabajas con dos empresas y las dos guardan su código en GitHub. Los enlaces a github.com/acme-corp van en tu navegador de trabajo. Los de github.com/contoso van en Firefox, donde tienes abierta la cuenta de ese cliente. Para tabear, hasta hoy, los dos eran lo mismo: github.com.

Así que el selector preguntaba cada vez, y de vez en cuando elegías el que no era. Alguien describió justo esto [en GitHub](https://github.com/rgdevment/LinkUnbound/issues/178), y fue el empujón que necesitaba para tabear 2.16.

**Lo esencial:**

- **Reglas por parte de la URL.** Una regla ahora puede mirar cómo empieza, cómo termina o qué contiene un enlace, así que una parte de un sitio tiene su propio navegador.
- **Los navegadores de la Microsoft Store aparecen solos,** con su ícono y su ventana privada.
- **Una sola lista de navegadores,** en el orden en que salen en el selector, y uno que agregaste tú puede ir primero.

¿Llegas recién? tabear es un selector de navegador pequeño y gratis para Windows y macOS que te pregunta dónde abrir cada enlace, o sigue tus reglas para no tener que preguntar. [Así funciona](/es/).

## Manda una parte de un sitio a su propio navegador

Hasta ahora una regla podía cubrir una dirección exacta, un subdominio, un sitio entero o la aplicación de la que venía el enlace. Alcanzaba para casi todo, pero no para los enlaces que comparten sitio y solo cambian después de la primera barra.

La nueva opción **La URL empieza con** resuelve eso. Le das el comienzo de la dirección, github.com/acme-corp, eliges tu navegador de trabajo y cada enlace de esa organización va ahí. El resto de github.com sigue la regla que ya tenía, o el selector si no tenía ninguna.

Compara carpetas completas, no letras. Una regla para /enterprise1 toma /enterprise1/website y /enterprise1/issues/9, pero nunca /enterprise10, que es de otra gente. Ahí fui cuidadoso, porque una regla que se lleva en silencio los enlaces de otra empresa es peor que no tener regla.

## Reglas para cómo termina un enlace, o qué contiene

Llegaron dos tipos más, porque la misma pregunta aparecía con otras formas.

**La URL termina con** mira el final de la dirección. Digamos que quieres que cada PDF se abra en el navegador donde lees y anotas: una regla para .pdf toma informe.pdf, y también INFORME.PDF?descarga=1, porque no cuentan las mayúsculas ni lo que viene después del signo de interrogación.

**La URL contiene** busca un trozo en cualquier parte de la dirección. Es la más amplia de las tres, así que sirve para una palabra que aparece en varios sitios, como el nombre de un proyecto o de un cliente.

No hay expresiones regulares. Tres opciones simples cubren lo que la gente pidió, y cualquiera de estas reglas se entiende de un vistazo.

> [!NOTE]
> Pasar a la 2.16 es seguro: las reglas que ya tienes se cargan igual que antes. Lo delicado es volver atrás. Si guardas una de estas reglas nuevas y luego vuelves a la 2.15, esa versión no puede leer tu archivo de reglas y te lo avisa en lugar de mostrarlas, así que cuando empieces a usarlas, quédate en la 2.16.

## Si dos reglas coinciden, gana la más precisa

Con más tipos de regla, a veces dos van a coincidir con el mismo enlace. tabear lo resuelve como lo harías tú: gana la regla que dice más sobre el enlace.

- Una regla atada a una aplicación, como todo lo que viene de Teams, sigue ganándole a cualquier regla de dirección.
- Después va una URL exacta, luego los tres tipos nuevos, luego un subdominio y al final un sitio entero o un tipo de archivo.
- Entre dos de los tipos nuevos gana el trozo más largo, porque describe mejor el enlace. Si empatan, empieza con le gana a termina con, y termina con le gana a contiene.

Así, con una regla de sitio para github.com y una de empieza con para github.com/acme-corp, un pull request de acme-corp va a tu navegador de trabajo y cualquier otro repositorio sigue la regla del sitio. La [guía de reglas](/es/ayuda/reglas/) explica el orden con ejemplos.

## Enséñaselo desde el selector, con un clic

No necesitas abrir los ajustes para nada de esto. Cuando el selector te pregunta por un enlace, **Recordar esta elección** ahora tiene más opciones en **Más**: te ofrece recordar lo que empieza con la primera carpeta de ese enlace, lo que termina con su extensión de archivo o lo que contiene el nombre de esa carpeta.

Las opciones que no tienen sentido para un enlace quedan en gris. Y el selector nunca te sugiere una regla tan amplia que se lleve media web, como todo lo que termina en .html.

## Los navegadores de la Microsoft Store aparecen solos

Si instalaste Firefox desde la Microsoft Store, tabear no lo veía. Para tenerlo en el selector había que buscar una ruta larga dentro de una carpeta oculta de Windows, agregarlo a mano y después elegir su ícono tú mismo. Alguien [lo preguntó](https://github.com/rgdevment/LinkUnbound/issues/176), y con razón: nadie debería tener que saber que esa carpeta existe.

Ahora los navegadores instalados desde la Store aparecen entre los detectados, con su propio ícono y su ventana privada. Si ya habías agregado uno a mano, no sale dos veces: tabear lo reconoce y conserva tu entrada.

![Ajustes de tabear, página Navegadores, con los navegadores instalados Google Chrome, Mozilla Firefox y Vivaldi, sus perfiles y su ventana privada, sobre el formulario para agregar un navegador a mano](./navegadores.webp "Ajustes › Navegadores: cada navegador instalado se detecta solo, con sus perfiles y su ventana privada")

## Una sola lista de navegadores, en el orden del selector

La misma pregunta tenía una segunda mitad. Los ajustes separaban los navegadores que encontraba tabear de los que agregabas tú, así que uno tuyo nunca podía quedar por encima de los detectados.

Ahora hay una sola lista, **En el selector, en este orden**, y lo que ves ahí es exactamente lo que muestra el selector. Los que agregaste lo dicen, y puedes llevar cualquiera al primer lugar con las flechas o arrastrándolo, para que tu favorito tenga el primer puesto y la tecla 1. Hay más sobre navegadores y perfiles en la [guía de navegadores](/es/ayuda/navegadores-y-perfiles/).

## Pequeñas mejoras que vas a notar hoy

En un Mac, el Dock y el Finder ahora también muestran el ícono nuevo de tabear, el que llegó con [el nombre nuevo en la 2.15](/es/novedades/#v2.15.0). La misma app, las mismas reglas y ahora la misma cara en todas partes.

## Consigue tabear 2.16

tabear es gratis y de código abierto bajo la licencia GPL-3.0, para Windows y macOS, sin cuenta, sin publicidad y sin telemetría. Tus reglas viven en un archivo pequeño en tu propio equipo.

Si ya lo usas, el selector te va a mostrar una franja que dice que la versión nueva está lista: pulsa **Actualizar** y se reinicia solo un momento después. Las copias de la Microsoft Store se actualizan desde la Store. Si llegas recién, [instálalo aquí](/es/#install) y mándale un enlace.

¿Hay algún enlace que todavía se te abre en el lugar equivocado? Cuéntamelo en GitHub. Lo mejor de esta versión empezó justo así.
