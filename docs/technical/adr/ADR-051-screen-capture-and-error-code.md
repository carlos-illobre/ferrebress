# ADR-051: La captura de un aviso se saca y se tapa en el dispositivo, y el código de un error sale del error

**Estado:** propuesto

## Contexto

«Avisar» y «Algo salió mal» llevan una captura de la pantalla (Zócalo 09 · R2.2; 00 · R9.4) que tapa
siempre lo privado: los datos de las personas de afuera y todo lo que pide un permiso de ver, también si
quien avisa lo puede ver (Zócalo 09 · R3.1). La persona ve la captura tapada antes de mandarla, y la
captura sin tapar no sale del dispositivo (R3.2). La aplicación ya saca la de «Algo salió mal» con
`html-to-image` (1.11.13), que saca del dibujo lo marcado `data-private` (`privateProps()`).

«Errores sin aviso» junta los iguales por código, pantalla y versión (R5.2). Hoy el código de «Algo
salió mal» es un número al azar (`F-1234`): dos fallas iguales nunca se juntarían. La maqueta 1.5 lo
muestra como «E-4F2A».

## Opciones

Para la captura:

| Opción | A favor | En contra |
|---|---|---|
| **`html-to-image` en el dispositivo, con lo marcado reemplazado por un bloque gris** | Ya está, se baja solo al avisar; tapar antes de dibujar hace que lo privado nunca esté en la imagen | Depende de que cada pantalla marque lo privado; las imágenes de otro origen no se dibujan |
| La captura del sistema (`getDisplayMedia`) | Lo que se ve, exacto | Pide permiso y elegir la pantalla en cada aviso; no se puede tapar nada antes |
| Tapar en el servidor | Una sola regla | La captura sin tapar sale del dispositivo, contra R3.2 |
| Mandar el estado de la pantalla en vez de una imagen | Más chico | Quien atiende no ve lo que vio la persona; lo privado viaja igual |

Para el código: al azar (como hoy), un número del servidor, o una huella del error.

## Decisión

- **La captura** se arma en `platform/view/capture.ts`, una sola para «Avisar» y «Algo salió mal»: carga
  `html-to-image` recién al usarse, dibuja `document.body` en JPEG (calidad 0,6, la mitad de la
  resolución del dispositivo, como hoy) y, antes de dibujar, cambia cada elemento marcado `data-private`
  por un bloque gris del mismo tamaño, sin su texto ni sus hijos; así la captura muestra dónde había algo
  tapado y la imagen nunca lo tuvo. Las imágenes y las letras van como las sirve el propio servidor; nada
  de otro origen.
- **Qué se marca:** `privateProps()` en la vista, como hoy, para los datos de las personas de afuera y para
  todo valor que pide un permiso de ver (un costo, un margen, un importe de la caja, una cuenta
  corriente). La regla de qué se marca está en el `rules.ts` de cada módulo de la aplicación, junto al permiso que lo deja ver,
  y una prueba de captura por pantalla con datos privados mira que la imagen no tiene esos textos.
- **El código de un error** es una huella del error, con la forma de la maqueta: `E-` y cuatro
  caracteres hexadecimales en mayúscula sacados del SHA-256 de su nombre, su mensaje con los números quitados y el primer renglón de la pila que
  es de la aplicación (archivo y función, sin línea ni columna). El mismo error en la misma versión da el
  mismo código; dos errores distintos en la misma pantalla y la misma versión coinciden con una
  probabilidad de 1 en 65.536, que se acepta. El servidor lo valida (`E-` y cuatro hexadecimales) y nunca lo usa como dato de nadie.

## Consecuencias

- Una pantalla que no marca algo privado lo deja salir en la captura: por eso la prueba de captura de
  cada pantalla con datos privados, y la revisión de seguridad de cada entrega lo mira.
- El código ya no se puede usar para saber cuándo pasó; para eso está la hora, que «Algo salió mal» ya
  muestra.
- `html-to-image` (ese nombre exacto, no `html-to-base64-image` ni otro parecido, que se publicó con código
  malicioso) queda como dependencia de la aplicación, con la versión fija, bajo `pnpm audit`; su peso solo se baja al
  avisar.
