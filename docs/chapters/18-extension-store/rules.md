# 18 · Tienda de extensiones: reglas

Lo que Ferrebress pone en la tienda de Zócalo: su catálogo, sus extensiones, lo que cada una
considera en curso y el nombre de las «Para toda la ferretería». La tienda es de Zócalo ([capítulo 07
de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/07-extension-store/rules.md)). Los números de las reglas son los mismos que
en Zócalo.

**Estado:** **fuera de esta etapa,** con sus escenarios. No hay extensiones ni tienda: en el servidor
está todo instalado y cada extensión es un permiso de rol, con la equivalencia en 02 · R9. Las reglas
quedan aprobadas como están, para cuando vuelva la tienda; la lista de R7.2 es la que usa esa
equivalencia.

## 1. La tienda y el permiso

- **R1.2** **«Instalar extensiones» no lo tiene Vendedor** (02 · R8.2).
- **R1.5** **Cómo se llama el negocio** (punto «Cómo se llama el negocio»; Zócalo 07 · R1.5): «la
  ferretería». Así, «Para todo el negocio» se dice «Para toda la ferretería», y si el catálogo no
  contesta, la tienda dice «La tienda de Ferrebress no contesta; lo instalado sigue andando»
  (Zócalo 07 · R1.3).

## 3. Instalar

- **R3.3** **Los permisos de una extensión «Para toda la ferretería»** no se le suman a Vendedor
  (02 · R8.3).

## 4. Desinstalar

- **R4.3** **Lo que está en curso en Ferrebress** (punto «Lo que está en curso»): un conteo abierto
  (16 · R10.2), productos unidos (07 · R17.4), un proveedor con su lista en dólares o una oferta
  vigente, y un producto propio, un servicio o un combo activo, o un presupuesto, un pedido de cliente
  o una venta abiertos que tengan alguno (08 · R17.7).

## 7. Las extensiones de Ferrebress (punto «Las extensiones de la aplicación»)

- **R7.1** **El catálogo de Ferrebress:** un servicio de Ferrebress en la nube que guarda cada
  extensión, las de Zócalo y las de Ferrebress, como un paquete firmado por Ferrebress.
- **R7.2** **Las extensiones de Ferrebress,** además de las diez de Zócalo (Zócalo 07 · R7.2), que
  suman 17:

  | Extensión | Qué agrega | Necesita |
  |---|---|---|
  | Cómo va el negocio completo | Ventas, Compras, Inventario, Para el contador y Lo que no se vendió (14 · R18.3) | — |
  | Duplicados e historia | Unir duplicados, el proveedor en uso, la historia del producto y buscar con una foto (07 · R10 a R16) | — |
  | Lectores generados por IA | Que una IA escriba el lector de una planilla (08 · R10, Zócalo 10 · R2) | IA |
  | Otros formatos y ofertas | Las listas en PDF y las ofertas de los proveedores (08 · R12, R13) | — |
  | Productos propios y combos | La lista propia, los productos propios, los servicios y los combos (08 · R14; 10 · R7) | — |
  | Productos en dólares | Las listas y las ventas en dólares, con la cotización (08 · R15; 10 · R7; 06 · R14) | — |
  | Conteos | Los sectores y los conteos (16) | — |

  «Administración completa» suma, en Ferrebress, Archivos de listas (06 · R23.4).
- **R7.3** **Una parte que pide otra extensión:** buscar con una foto, de «Duplicados e historia»,
  está solo con «IA» instalada (07 · R17.3).

## Escenarios

- **E02** **Dado** una persona con solo el rol Vendedor, **cuando** abre Más → Extensiones,
  **entonces** ve la tienda: «Espejo» con «Instalar» y «Conteos» con «Pedírsela al administrador».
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
- **E37** **Dado** un Vendedor, **cuando** instala «Configuración completa», **entonces** él elige sus
  colores en todos sus dispositivos y los demás siguen sin la extensión.
- **E39** **Dado** un Vendedor, **cuando** toca «Pedírsela al administrador» en «Conteos» y escribe
  «para el inventario de fin de mes», **entonces** la ficha dice «Pedida» y los Administradores ven
  en Más → Extensiones el número 1 y el pedido arriba de la lista, con quién, cuándo y para qué.
- **E42** **Dado** un Vendedor, **cuando** manda al servidor el pedido de instalar «Conteos»,
  **entonces** se rechaza y queda anotado el intento.
