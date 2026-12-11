# 18 · Tienda de extensiones: reglas

Donde se ven las extensiones de Ferrebress: su catálogo, qué agrega cada una, para quién es, su
precio, lo que cada una considera en curso y cómo se nombra a la ferretería en sus textos. El
resumen está en [summary.md](summary.md); las pantallas, en [screens.md](screens.md).

**Estado:** **fuera de esta etapa,** con sus escenarios. No hay extensiones ni tienda: en el servidor
está todo instalado y cada extensión es un permiso de rol, con la equivalencia en 02 · R9. Las reglas
quedan aprobadas como están, para cuando vuelva la tienda; la lista de R7.2 es la que usa esa
equivalencia.

**Lo que no está acá, y por qué:**

- **Cómo se instala, se desinstala, se pide y se firma una extensión no está escrito:** en esta etapa
  todo viene instalado y lo que ve cada rol lo deciden los roles y los permisos que da el
  administrador (02 · R9). Lo que sí está de eso (R1.2, R3.3, R4.3, R7.1 y los escenarios que
  instalan) es lo que la ferretería ya decidió para cuando vuelva la tienda.

## 1. La tienda y el permiso

- **R1.2** **«Instalar extensiones» no lo tiene Vendedor** (02 · R8.2).
- **R1.3** **En el celular y en la computadora,** con las mismas reglas (00 · R1.5). Todo
  necesita conexión: sin ella, la tienda se ve gris con «Sin conexión» y vuelve sola al volver la
  conexión (00 · R4.4). Si el que no contesta es el catálogo de Ferrebress (R7.1), la tienda
  dice «La tienda de Ferrebress no contesta; lo instalado sigue andando».
- **R1.5** **Cómo se llama el negocio en los textos:** «la ferretería». Así, «Para todo el negocio»
  se dice «Para toda la ferretería» (R11.1), y si el catálogo no contesta, la tienda dice «La tienda
  de Ferrebress no contesta; lo instalado sigue andando» (R1.3).

## 2. Qué se ve

- **R2.1** **La lista** muestra todas las extensiones de Ferrebress (R7.2), cada una con su ícono, su
  nombre, su descripción corta, su precio, para quién es («Para vos» o «Para toda la ferretería»,
  R11.1) y si está instalada.
- **R2.2** **La ficha de una extensión** muestra además su descripción larga; qué agrega (sus
  pantallas, sus permisos y sus ajustes); qué necesita (otras extensiones, internet, la IA); y
  capturas de lo que agrega.
- **R2.3** **El precio** se ve en la lista y en la ficha. Hoy todas dicen «Gratis» (R8.1).

## 3. Instalar

- **R3.3** **Los permisos de una extensión «Para toda la ferretería»** no se le suman a Vendedor
  (02 · R8.3).

## 4. Desinstalar

- **R4.3** **Lo que está en curso en Ferrebress,** que no deja desinstalar: un conteo abierto
  (16 · R10.2), productos unidos (07 · R17.4), un proveedor con su lista en dólares o una oferta
  vigente, y un producto propio, un servicio o un combo activo, o un presupuesto, un pedido de cliente
  o una venta abiertos que tengan alguno (08 · R17.7).

## 7. Las extensiones de Ferrebress

- **R7.1** **El catálogo de Ferrebress:** un servicio de Ferrebress en la nube que guarda cada
  extensión como un paquete firmado por Ferrebress.
- **R7.2** **Las extensiones de Ferrebress,** 17:

  | Extensión | Qué agrega | Necesita |
  |---|---|---|
  | Usuarios completo | Los roles armables y las sesiones y huellas de cada persona (02 · R9.2) | — |
  | Configuración completa | Colores, animaciones, formato de la hora, nombre del dispositivo (04 · R12.3) | — |
  | Administración completa | Todos los ajustes y el historial de las anomalías, y Archivos de listas (06 · R23.4) | — |
  | Espejo | El celular y la computadora con la misma pantalla (03 · R6) | — |
  | IA | La clave, el tope y los usos de la IA (06 · R13) | — |
  | Sin conexión | Entrar y trabajar sin conexión (15) | — |
  | Mejoras y errores | Avisar un error o pedir una mejora (12) | — |
  | Procesos | Los procesos de la ferretería, dibujados (17) | — |
  | Conectar una IA | Que una IA de afuera use Ferrebress por MCP (19) | — |
  | Atajos de teclado | La navegación con las flechas, las letras con Alt y las teclas de cada pantalla, que cada persona puede cambiar, en la computadora (21) | — |
  | Cómo va el negocio completo | Ventas, Compras, Inventario, Para el contador y Lo que no se vendió (14 · R18.3) | — |
  | Duplicados e historia | Unir duplicados, el proveedor en uso, la historia del producto y buscar con una foto (07 · R10 a R16) | — |
  | Lectores generados por IA | Que una IA escriba el lector de una planilla (08 · R10, 06 · R13) | IA |
  | Otros formatos y ofertas | Las listas en PDF y las ofertas de los proveedores (08 · R12, R13) | — |
  | Productos propios y combos | La lista propia, los productos propios, los servicios y los combos (08 · R14; 10 · R7) | — |
  | Productos en dólares | Las listas y las ventas en dólares, con la cotización (08 · R15; 10 · R7; 06 · R14) | — |
  | Conteos | Los sectores y los conteos (16) | — |

- **R7.3** **Cada extensión depende solo de las que dice que necesita** (R7.2). Una parte de una
  extensión puede pedir además otra, sin necesitarla para lo demás: esa parte está solo con la otra,
  y lo dice su capítulo. Buscar con una foto, de «Duplicados e historia», está solo con «IA»
  (07 · R17.3).

## 8. El precio

- **R8.1** **Cada extensión tiene un precio,** que hoy es $ 0 para todas: se ven «Gratis» y no se
  cobra nada.
- **R8.2** **El día que se cobre,** comprar una extensión lo hace solo el Superadministrador.

## 11. Para vos o para toda la ferretería

- **R11.1** **Cada extensión dice para quién es.** **«Para vos»:** es de cada persona, para sí, en
  todos sus dispositivos, y no toca datos de los demás. Son «Configuración completa» (04 · R12.3), «Espejo» (03 · R11.2) y «Atajos de teclado» (21 · R1.1). **«Para toda
  la ferretería»:** las demás; cambian lo que ven todos. En esta etapa, las dos son permisos de rol
  (02 · R9.5).

## Escenarios

- **E02** **Dado** una persona con solo el rol Vendedor, **cuando** abre Más → Extensiones,
  **entonces** ve la tienda: «Espejo» con «Instalar» y «Conteos» con «Pedírsela al administrador».
- **E03** **Dado** la tienda abierta, **cuando** se corta la conexión, **entonces** se ve gris con
  «Sin conexión»; vuelve sola al volver la conexión.
- **E05** **Dado** la tienda, **cuando** se abre, **entonces** están las 17 extensiones de R7.2, cada
  una con su ícono, su nombre, su descripción corta, «Gratis» y si está instalada.
- **E06** **Dado** la ficha de «Lectores generados por IA», **cuando** se abre, **entonces** dice que
  agrega el lector que escribe la IA y el chat con la IA, que necesita «IA» e internet, y tiene
  capturas.
- **E08** **Dado** «Conteos» sin instalar, **cuando** se toca «Instalar», **entonces** se instala sin
  preguntar y Depósito tiene la pestaña Conteos.
- **E09** **Dado** «Lectores generados por IA» e «IA» sin instalar, **cuando** se toca «Instalar» en
  «Lectores generados por IA», **entonces** dice que necesita «IA» y ofrece «Instalar las 2», que
  instala las dos.
- **E10** **Dado** «Instalar las 2» y una falla al instalar la segunda, **cuando** termina,
  **entonces** no quedó ninguna instalada y dice que no se pudo.
- **E11** **Dado** «Conteos» recién instalada, **cuando** se miran los roles, **entonces** «Contar
  stock» lo tienen Administrador y Superadministrador, y Vendedor no.
- **E12** **Dado** «Conteos» instalada y «Administración completa» sin instalar, **cuando** se cierra
  un conteo, **entonces** valen los números de arranque de los conteos.
- **E15** **Dado** «IA» y «Lectores generados por IA» instaladas, **cuando** se quiere desinstalar
  «IA», **entonces** no deja y dice que la necesita «Lectores generados por IA».
- **E16** **Dado** un conteo abierto, **cuando** se quiere desinstalar «Conteos», **entonces** no deja
  y dice qué conteo hay que cerrar.
- **E22** **Dado** ninguna extensión instalada, **cuando** se vende, se cobra, se recibe mercadería y
  se cierra la caja, **entonces** todo anda.
- **E23** **Dado** cualquier extensión, **cuando** se mira su precio, **entonces** dice «Gratis» y no
  se pide ningún pago.
- **E37** **Dado** un Vendedor, **cuando** instala «Configuración completa», **entonces** él elige sus
  colores en todos sus dispositivos y los demás siguen sin la extensión.
- **E39** **Dado** un Vendedor, **cuando** toca «Pedírsela al administrador» en «Conteos» y escribe
  «para el inventario de fin de mes», **entonces** la ficha dice «Pedida» y los Administradores ven
  en Más → Extensiones el número 1 y el pedido arriba de la lista, con quién, cuándo y para qué.
- **E42** **Dado** un Vendedor, **cuando** manda al servidor el pedido de instalar «Conteos»,
  **entonces** se rechaza y queda anotado el intento.
- **E47** **Dado** la tienda, **cuando** se abre y el catálogo no contesta, **entonces** las
  extensiones dicen «Para toda la ferretería» y el aviso dice «La tienda de Ferrebress no contesta;
  lo instalado sigue andando».
