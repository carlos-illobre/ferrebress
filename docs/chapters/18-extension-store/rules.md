# 18 · Tienda de extensiones: reglas

Donde se ven las extensiones de Ferrebress y se instalan o se desinstalan en esta ferretería. El
resumen está en [summary.md](summary.md); las pantallas, en [screens.md](screens.md).

**El núcleo** es lo que no puede faltar: lo tiene toda instalación y no se desinstala. **Las
extensiones** son todo lo demás, más las versiones completas de lo que el núcleo trae simplificado.
Qué es núcleo y qué extensión lo dice la sección «El núcleo y las extensiones» de las reglas de cada
capítulo.

## 1. La tienda y el permiso

- **R1.1** **La tienda es del núcleo:** sin ella no se suma ninguna extensión. El núcleo no aparece en
  la tienda y no se desinstala.
- **R1.2** **Más → Extensiones** (00 · R1.2), solo para quien tiene **«Instalar extensiones»**, del
  grupo Extensiones (02 · R7.1). Al instalar el sistema lo tienen el Administrador y el
  Superadministrador; Vendedor, no (02 · R8.2). Quien no lo tiene no ve la opción: por la dirección,
  ve «Sin permiso» (02 · R7.7).
- **R1.3** **En el celular y en la computadora,** con las mismas reglas (00 · R1.5). Todo necesita
  conexión: sin ella, la tienda se ve gris con «Sin conexión» y vuelve sola al volver la conexión
  (00 · R4.4).
- **R1.4** **Cada ambiente tiene sus extensiones:** lo instalado en pruebas no pasa a producción, ni
  al revés.

## 2. Qué se ve

- **R2.1** **La lista** muestra todas las extensiones de Ferrebress (R7.2), instaladas y sin instalar,
  cada una con su ícono, su nombre, su descripción corta, su precio y si está instalada.
- **R2.2** **La ficha de una extensión** muestra además su descripción larga; qué agrega (sus
  pantallas, sus permisos y sus ajustes); qué necesita (otras extensiones, internet, la IA); y
  capturas de lo que agrega. Tiene «Instalar» o «Desinstalar», según esté.
- **R2.3** **El precio** se ve en la lista y en la ficha. Hoy todas dicen «Gratis» (R8.1).

## 3. Instalar

- **R3.1** **«Instalar»,** en la ficha, sin confirmación: instalar se deshace desinstalando.
- **R3.2** **Si necesita otras extensiones que no están instaladas,** antes dice cuáles y las instala
  todas juntas con «Instalar las N» («Instalar las 2»). Se instalan todas o ninguna.
- **R3.3** **Al instalarla,** sus permisos se les suman al Administrador y al Superadministrador
  (02 · R7.4); a Vendedor, no (02 · R8.3). Sus pantallas propias llegan con ella; sus números del
  negocio se ven y se cambian con «Administración completa» y, sin ella, valen con su valor de
  arranque (06 · R23.7). Sus tipos de anomalía empiezan a contar desde ese momento.
- **R3.4** **Lo instalado se ve en todos los dispositivos** con su próximo pedido al servidor, sin
  recargar la aplicación ni avisar (00 · R12.6).
- **R3.5** **Volver a instalar una extensión** la deja como estaba al desinstalarla, con sus datos
  (R4.5), salvo que se hayan borrado (R4.6).

## 4. Desinstalar

- **R4.1** **«Desinstalar»,** en la ficha, con una confirmación que dice qué deja de verse (sus
  pantallas, sus permisos y sus ajustes) y que sus datos se guardan.
- **R4.2** **No se desinstala una extensión que otra instalada necesita:** dice cuál, para
  desinstalar primero esa.
- **R4.3** **No se desinstala con algo en curso:** dice qué hay que terminar antes. Qué es «en curso»
  lo dice el capítulo de cada extensión: una persona activa con un rol que no es fijo (02 · R8.9), un conteo abierto (16 · R10.2), un borrador de un proceso
  (17 · R8.2), productos unidos (07 · R17.4), un proveedor con su lista en dólares o una oferta
  vigente (08 · R17.7).
- **R4.4** **Lo desinstalado deja de verse en todos los dispositivos** con su próximo pedido. Sus
  permisos dejan de valer y de verse; los roles los conservan y vuelven a valer al instalarla de nuevo. Quien tiene abierta una pantalla de la extensión ve «Ya no está instalada» y a los 5 segundos vuelve a la primera opción del menú, como al perder un permiso (02 · R7.7).
- **R4.5** **Los datos de una extensión desinstalada se conservan,** sin verse, y vuelven al
  instalarla de nuevo.
- **R4.6** **Borrar los datos de una extensión** lo hace solo el Superadministrador, aparte, solo con la
  extensión desinstalada, desde su ficha, con «Borrar sus datos» y una confirmación que dice qué se borra y que no se
  recupera. Quién hizo qué no se borra nunca (05 · R7.2).

## 5. Dos personas a la vez

- **R5.1** **Si dos personas instalan o desinstalan lo mismo a la vez,** vale la primera; la segunda ve
  el estado nuevo y decide de nuevo, como un ajuste (06 · R2).

## 6. El núcleo sin cada extensión

- **R6.1** **El núcleo funciona solo, sin ninguna extensión,** y nunca depende de una.
- **R6.2** **Lo que da una extensión que no está instalada no aparece,** para nadie: ni en el menú, ni
  en Más, ni en las pestañas, ni dentro de las pantallas; sin hueco, sin «Pronto» y sin «Instalá…»
  (00 · R12.2). Quien no puede instalar no se entera de las extensiones que no están.
- **R6.3** **Cada capítulo dice cómo andan sus pantallas sin cada extensión** que lo completa, en su
  sección «El núcleo y las extensiones».

## 7. Las extensiones de Ferrebress

- **R7.1** **Solo extensiones propias de Ferrebress,** que vienen con cada versión: la tienda las
  instala y las desinstala, y no se sube ni se baja ninguna de otro lado. Una extensión nueva aparece
  en la tienda, sin instalar, con la versión nueva de Ferrebress (00 · R5); una instalada se pone al
  día sola con cada versión. Las de terceros y las que arme una IA no están: quedan para más
  adelante.
- **R7.2** **Las extensiones:**

  | Extensión | Qué agrega | Necesita |
  |---|---|---|
  | Usuarios completo | Los roles armables y las sesiones y huellas de cada persona (02 · R8.7) | — |
  | Configuración completa | Colores, animaciones, formato de la hora, nombre del dispositivo (04 · R12.3) | — |
  | Administración completa | Todos los ajustes, el historial de las anomalías y Archivos de listas (06 · R23.4) | — |
  | Cómo va el negocio completo | Ventas, Compras, Inventario, Para el contador y Lo que no se vendió (14 · R18.3) | — |
  | Espejo | El celular y la computadora con la misma pantalla (03 · R6) | — |
  | Duplicados e historia | Unir duplicados, el proveedor en uso, la historia del producto y buscar con una foto (07 · R10 a R16) | — |
  | Lectores generados por IA | Que una IA escriba el lector de una planilla (08 · R10, R11) | IA |
  | Otros formatos y ofertas | Las listas en PDF y las ofertas de los proveedores (08 · R12, R13) | — |
  | Productos propios y combos | La lista propia, los productos propios, los servicios y los combos (08 · R14; 10 · R7) | — |
  | Productos en dólares | Las listas y las ventas en dólares, con la cotización (08 · R15; 10 · R7; 06 · R14) | — |
  | IA | La clave, el tope y los usos de la IA de lo instalado (06 · R13) | — |
  | Sin conexión | Entrar y trabajar sin conexión (15) | — |
  | Mejoras y errores | Avisar un error o pedir una mejora (12) | — |
  | Conteos | Los sectores y los conteos (16) | — |
  | Procesos | Los procesos del negocio, dibujados (17) | — |
  | Conectar una IA | Que una IA de afuera use Ferrebress por MCP (19) | — |
- **R7.3** **Cada extensión depende solo del núcleo** y de las que dice que necesita (R7.2). Una
  parte de una extensión puede pedir además otra, sin necesitarla para lo demás: buscar con una foto,
  de «Duplicados e historia», está solo con «IA» instalada (07 · R17.3).

## 8. El precio

- **R8.1** **Cada extensión tiene un precio,** que hoy es $ 0 para todas: se ven «Gratis» y no se
  cobra nada.
- **R8.2** **El día que se cobre,** comprar una extensión lo hace solo el Superadministrador.

## 9. Quién hizo qué

- **R9.1** **Se anota** instalar, desinstalar y borrar los datos de una extensión, con quién lo hizo y
  cuál (05). Mirar la tienda no se anota.

## 10. Seguridad

- **R10.1** **El servidor controla el permiso en cada pedido** de la tienda, no solo la aplicación.
- **R10.2** **Lo de una extensión que no está instalada no responde,** para nadie: el servidor lo
  trata como si no existiera, también para una IA conectada (19).
- **R10.3** **No se puede subir código** a la tienda: solo se prenden y se apagan las extensiones que
  vienen con la versión (R7.1).
- **R10.4** **Una IA conectada no instala ni desinstala extensiones** (19 · R6.2).

## Escenarios

### La tienda y el permiso

- **E01** **Dado** una persona con el rol Administrador, **cuando** abre Más, **entonces** ve
  «Extensiones» y la tienda.
- **E02** **Dado** una persona con solo el rol Vendedor, **cuando** abre Más, **entonces** no ve
  «Extensiones»; **y cuando** la abre por la dirección, **entonces** ve «Sin permiso».
- **E03** **Dado** la tienda abierta, **cuando** se corta la conexión, **entonces** se ve gris con
  «Sin conexión» y no se puede instalar ni desinstalar; vuelve sola al volver la conexión.
- **E04** **Dado** «Conteos» instalada en pruebas, **cuando** se abre la tienda en producción,
  **entonces** «Conteos» no está instalada ahí.

### Qué se ve

- **E05** **Dado** la tienda, **cuando** se abre, **entonces** están las 16 extensiones de R7.2, cada
  una con su ícono, su nombre, su descripción corta, «Gratis» y si está instalada.
- **E06** **Dado** la ficha de «Lectores generados por IA», **cuando** se abre, **entonces** dice que
  agrega el lector que escribe la IA y el chat con la IA, que necesita «IA» e internet, y tiene
  capturas.
- **E07** **Dado** la tienda, **cuando** se busca el núcleo, **entonces** no está: no se instala ni
  se desinstala.

### Instalar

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
- **E13** **Dado** la computadora instala «Procesos», **cuando** el celular de otra persona hace su
  próximo pedido, **entonces** ve «Procesos» en Más, sin recargar.

### Desinstalar

- **E14** **Dado** «Procesos» instalada, **cuando** se toca «Desinstalar», **entonces** pide
  confirmar, diciendo que deja de verse Más → Procesos con sus permisos y que los dibujos se guardan.
- **E15** **Dado** «IA» y «Lectores generados por IA» instaladas, **cuando** se quiere desinstalar
  «IA», **entonces** no deja y dice que la necesita «Lectores generados por IA».
- **E16** **Dado** un conteo abierto, **cuando** se quiere desinstalar «Conteos», **entonces** no deja
  y dice qué conteo hay que cerrar.
- **E17** **Dado** «Procesos» desinstalada, **cuando** se vuelve a instalar, **entonces** están los
  mismos procesos, con sus dibujos.
- **E18** **Dado** un rol armado con «Contar stock» y «Conteos» desinstalada, **cuando** se vuelve a
  instalar, **entonces** el rol vuelve a tener «Contar stock».
- **E19** **Dado** «Procesos» instalada, **cuando** se busca «Borrar sus datos», **entonces** no está:
  primero hay que desinstalarla.
- **E20** **Dado** «Procesos» desinstalada, **cuando** el Superadministrador toca «Borrar sus datos» y se confirma,
  **entonces** los procesos se borran y al reinstalarla no hay ninguno; en Quién hizo qué siguen los
  cambios de los procesos y queda quién borró los datos.

### Dos a la vez, el núcleo y el precio

- **E21** **Dado** dos Administradores con la ficha de «Conteos» abierta, **cuando** uno la instala y
  el otro toca «Instalar» después, **entonces** el segundo ve que ya está instalada.
- **E22** **Dado** ninguna extensión instalada, **cuando** se vende, se cobra, se recibe mercadería y
  se cierra la caja, **entonces** todo anda.
- **E23** **Dado** cualquier extensión, **cuando** se mira su precio, **entonces** dice «Gratis» y al
  instalarla no se pide ningún pago.

### Quién hizo qué y seguridad

- **E24** **Dado** un Administrador que instala «Conteos» y la desinstala, **cuando** se abre Quién
  hizo qué, **entonces** están las dos cosas, con quién y cuándo.
- **E25** **Dado** «Procesos» sin instalar, **cuando** llega al servidor un pedido de los procesos,
  **entonces** lo contesta como si no existiera, también para un Superadministrador.
- **E26** **Dado** una persona sin «Instalar extensiones», **cuando** manda al servidor el pedido de
  instalar una extensión, **entonces** se rechaza y queda anotado el intento.
- **E27** **Dado** la tienda, **cuando** se quiere subir un archivo para instalar algo, **entonces**
  no hay forma: solo están las extensiones de R7.2.
- **E28** **Dado** una IA conectada, **cuando** pide instalar una extensión, **entonces** no hay
  ninguna función para eso.
- **E29** **Dado** «Procesos» desinstalada y un Administrador sin el rol Superadministrador, **cuando** abre su ficha, **entonces** no tiene «Borrar sus datos».
- **E30** **Dado** una persona con Más → Procesos abierto, **cuando** otra desinstala «Procesos», **entonces** con su próximo pedido ve «Ya no está instalada» y a los 5 segundos vuelve a la primera opción del menú.
