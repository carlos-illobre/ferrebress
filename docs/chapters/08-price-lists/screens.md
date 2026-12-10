# 08 · Listas de precios: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista es provisoria y se puede cambiar sin tocar la lógica (constitución, «Cómo se trabaja»).
Las reglas están en [rules.md](rules.md); acá se nombran por su número.

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (Zócalo 00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (Zócalo 13; 02 · R9.2), también con el teclado; en el
  celular, con una mano y sin desplazarse al costado.
- **Los estados de siempre:** cargando (Zócalo 00 · R7), sin conexión (gris con lo último que se vio y
  «Reintentar», R1.5), sin permiso (Zócalo 00 · R1.8; Zócalo 02 · R7.7) y vacía (su título y la acción; la explicación en «?», Zócalo 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.6).
- **Lo que no se puede usar no se ve:** cada acción aparece solo para quien tiene su permiso
  (R1.2).

## 1. Catálogo → Listas

Los proveedores y la entrada para subir una lista.

**Muestra:**

- Arriba, cuántos proveedores hay, cuántos tienen una lista en espera y cuántos una que no se pudo
  leer. Los dos últimos filtran la lista al tocarlos; tocar de nuevo saca el filtro.
- Un buscador de proveedores, que filtra mientras se escribe, sin distinguir acentos ni mayúsculas
  (R1.1).
- Los proveedores, en orden alfabético, cada uno con:
  - su nombre y, en una línea, su contacto: el vendedor y el teléfono o WhatsApp, con el correo y
    la nota más apagados (los ve cualquiera, R1.3);
  - la fecha de su última lista aplicada y hace cuántos días, o «Sin listas todavía» (con «Ver
    costos»);
  - si tiene algo pendiente: «En espera» (con un acceso a ver qué cambia) o «No se pudo leer», con
    el motivo en una línea, cortada si no entra; el texto entero se ve al pasar el mouse o al
    tocarlo; con «Ver costos»;
  - «Subir lista» de ese proveedor (con «Cargar listas»).
- Los proveedores dados de baja no están en la lista: se ven con un filtro aparte, «Dados de baja»,
  cada uno con «Reactivar» (R2.5).

**Se puede:**

- Subir una lista sin decir de quién es (pantalla 2), con «Cargar listas». En la computadora,
  también soltando el archivo sobre la pantalla.
- Subir la lista de un proveedor en particular, desde su renglón: no se pregunta de quién es (R4.3).
- Dar de alta un proveedor con solo su nombre, con «Administrar proveedores» (R2.2); al subir una
  lista, también con «Cargar listas». El nombre
  repetido se rechaza en el lugar (E10); el de uno dado de baja ofrece «Reactivar» (E94).
- Abrir un proveedor (pantalla 4).

**Vacía:** sin proveedores, dice que el primer paso es subir la primera lista (o dar de alta un
proveedor, según los permisos de quien mira).

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para subir una lista y para ir al buscador; ↑ ↓ recorren los
proveedores sin sacar el cursor del buscador; Enter abre el elegido. En «Otras cosas» de cada proveedor,
«Subir lista» de ese proveedor y, en los dados de baja, «Reactivar»; en «Otras cosas» de la pantalla, dar
de alta un proveedor y los filtros («En espera», «No se pudo leer», «Dados de baja»).

## 2. Subir una lista

Se abre desde la pantalla 1 o desde la de un proveedor, sin salir de ella: lo que se está
subiendo se sigue viendo mientras se trabaja en otra cosa.

**El recorrido:**

1. Se elige el archivo (o se suelta). Si no es Excel, CSV o PDF con texto, o pasa el tamaño máximo, se rechaza
   ahí mismo diciendo por qué, sin subirlo (R4.2). Si otra lista de ese proveedor se está aplicando,
   la nueva espera su turno, y se dice (R4.8).
2. Se ve el avance de la subida y, después, el de la lectura: cuántas filas leyó de cuántas
   (R4.9). Con una planilla muy grande, antes de leerla se avisa cuántas filas tiene y que puede
   tardar, con «Leer igual» y «Cancelar» (R4.12).
3. De quién es (R4.3): si lo reconoció su lector, se ve el proveedor con «Cambiar», sin
   preguntar; si se dedujo por el nombre, «¿Es de Bulonera Centro?», con «Sí» y «No, es de otro».
   Con «No», con «Cambiar» o si no se dedujo ninguno, se elige de una lista con buscador y
   «Proveedor nuevo», que deja escribir el nombre y, si se quiere, los demás datos (R2.2). La
   lectura sigue mientras tanto.
4. «Lista completa» (de arranque) o «Solo cambios», que se puede cambiar mientras sube y lee, con
   la aclaración de que una lista de solo cambios no da de baja nada (R4.7).
5. Si el proveedor ya tenía una lista en espera, se avisa que esta la reemplaza (R4.8).
6. Al terminar de leer, no se cambia de pantalla: un aviso dice que la lista está lista, con «Ver
   qué cambia» (pantalla 3). Así no se corta lo que la persona estaba haciendo (R4.10).

**Se puede:** cancelar mientras sube (no queda nada) o lee (la lista queda descartada y su archivo,
guardado) (R4.11). Subir otras listas mientras tanto, de otros proveedores: cada una con su avance (R4.10).

**El avance de la lectura:** la planilla que se lee fila por fila, con cuántas filas leyó de
cuántas.

**Si no se pudo leer:** dice por qué, que la lista quedó guardada y que hay una anomalía para que
alguien la mire (R4.6). No pregunta qué columna es qué.

## 3. Ver qué cambia y aplicar

Una lista en espera, antes de aplicarla. Se llega al terminar de subirla o desde el estado «En
espera» de un proveedor.

**Muestra:**

- De quién es, su fecha y si es completa o de solo cambios; el nombre del archivo y quién la subió
  y cuándo, en una línea apagada (R6.2). Si la leyó un lector nuevo, «Lector nuevo: revisala» bien a la vista (R5.7).
- El resumen: nuevos, cambian de costo, quedan igual, ya no vienen y filas salteadas. La variación
  promedio de los que cambian, y que no cuenta los «Para revisar», van en su «?». Cada número filtra el detalle al tocarlo.
- «Para revisar», arriba de todo: los costos que cambian más que el porcentaje del ajuste de Administración (R6.4; 06 · R8.1, de arranque 50 %).
- El detalle, producto por producto: código, descripción, marca, costo anterior y nuevo, y cuánto
  cambia; los que cambian primero. Cada costo deja ver su cuenta (R3.4). Se busca por código o
  palabras, y se baja de a partes (R6.3).
- Las filas salteadas, cada una con lo que traía y su motivo.
- Si da de baja más que el porcentaje del ajuste, el aviso arriba (R6.5).
- Si la fecha es anterior a la última aplicada, por qué no se puede aplicar (R6.10).

**Se puede:**

- Aplicar, con «Cargar listas». El botón dice lo que va a pasar («Aplicar: 4 nuevos, 31 costos, 2
  bajas», o «Aplicar y dar de baja 812 productos»). Mientras se aplica se ve el avance; al
  terminar, cuántos productos se crearon, cuántos costos cambiaron y cuántos se dieron de baja
  (R6.6, E60). Si falla, dice por qué y la lista sigue en espera, con «Reintentar».
- Descartar, con «Cargar listas» (R6.11).
- Bajar el archivo original, mientras se guarde; si no, «Ya no se guarda el archivo» (R4.4).
- Mientras se aplica, cancelar: se deshace todo y la lista sigue en espera (R4.11).

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para aplicar y, mientras se aplica, para cancelar; ↑ ↓
recorren el detalle; Enter abre la cuenta del costo elegido. En «Otras cosas» de la pantalla, «Descartar» y
bajar el archivo original.

## 4. El proveedor

Todo lo de un proveedor. Se llega desde la pantalla 1.

**Muestra, en partes:**

- **Datos:** nombre, CUIT, vendedor, teléfono o WhatsApp, correo y nota (R2.1). Los ve cualquiera.
  Su plazo de pago lo suma Compras (11) y se cambia con «Administrar proveedores».
- **Cómo cobra** (con «Ver costos»): si sus precios incluyen IVA, sus descuentos (nombre,
  porcentaje y si valen para todas las marcas o para una), su IVA de arranque y qué pasa con los
  costos al cambiar esto (R3.2).
- **Listas** (con «Ver costos»): todas, de la más nueva a la más vieja, con su fecha, su estado,
  quién la subió y quién la aplicó o descartó, cuándo, y su archivo para bajar (R6.7). La que está
  en espera lleva a la pantalla 3.
- **Productos** (con «Ver costos»): código, descripción, marca y costo con su cuenta, en orden
  alfabético, con un buscador; los dados de baja aparte, con desde qué lista dejaron de venir (R8).

**Se puede:**

- Cambiar cada dato y cómo cobra, con «Administrar proveedores»: se guarda al cambiarlo, con
  «Deshacer» (R1.7). Agregar, quitar y ordenar descuentos. Si el cambio recalcula costos, antes se
  ve cuántos cambian y se confirma (R3.5).
- Subir una lista de este proveedor, con «Cargar listas» (pantalla 2).
- Dar de baja el proveedor, con «Administrar proveedores», desde el «…» («Otras cosas») de su
  pantalla, no a la vista, viendo antes cuántos productos pierden
  su costo y cuántos quedan dados de baja, y confirmando; no tiene «Deshacer» (R2.4). Se vuelve
  atrás con «Reactivar», si está dado de baja (R2.5).

**Atajos de arranque (computadora, con «Atajos de teclado»):** una letra fija para cada parte y otra para subir una lista. En «Otras cosas»
de la ficha, agregar un descuento y dar de baja o reactivar el proveedor; en «Otras cosas» de cada
descuento, quitarlo. Los descuentos no tienen orden (R3.2): no hay cómo moverlos.

## 5. Más → Administración → Lectores

Los lectores de todos los proveedores (R5.8). Se llega desde Administración.

**Muestra:** cada proveedor con sus lectores; de cada lector, de dónde salió (escrito por un
programador, automático o generado por IA), desde cuándo existe, qué lista leyó por última vez y si
está activo. Se busca por proveedor.

**Se puede:** desactivar un lector y volver a activarlo, con «Cambiar los ajustes» (Zócalo 06 · R1.4),
con «Deshacer». Con el mismo permiso, elegir el proveedor de un lector que vino con la aplicación y
todavía no tiene uno, en «Otras cosas» del lector (R5.1, R5.8). La ve cualquiera con sesión, como
Administración.

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren los lectores; activar o desactivar y elegir el proveedor,
en «Otras cosas» de cada lector (Zócalo 00 · R2.14).

## Lo que se agrega a Administración

Las pantallas de Administración están en el [capítulo 06](../06-administration/screens.md): los
tres ajustes de las listas (06 · R8) y la pantalla de anomalías (Zócalo 06 · R9).

## 6. El chat con la IA

**Maqueta:** la de la versión 1.5, como las demás pantallas de este capítulo; dónde vive cada una, en el [inventario de la versión 1.5](../../design/mockups/v15/screens.md).

Se abre dentro de «Subir una lista» (pantalla 2) cuando la IA pregunta, y desde «Ver qué cambia»
(pantalla 3) de una lista leída por un lector generado, sin salir de ellas (R10.7, R10.9).

**Muestra:**

- De qué lista y de qué proveedor es, y lo conversado hasta ahora, con quién escribió cada mensaje.
- La pregunta de la IA, si hay una abierta, con el pedazo de la planilla del que habla.
- Mientras la IA trabaja, «La IA está escribiendo el lector», y el intento por el que va (R10.4).
- Si el chat está deshabilitado, por qué: falta la clave, se alcanzó el tope, la cuenta no tiene
  crédito o Claude no contesta (R10.12).

**Se puede:**

- Contestar o escribir, con «Chatear con la IA» y «Cargar listas» (R10.8): un mensaje de hasta 2.000
  letras, en un campo de una sola línea, que se manda con el botón «Mandar» o con Enter (lo que hace
  el navegador en un campo así, con o sin «Atajos de teclado»). Sin el primero, se lee lo conversado y dice que la pregunta la contesta quien tenga el
  permiso.
- Cerrar: la lista queda «Con una pregunta» y se retoma desde Listas.
- Con «Cargar listas» y «Lectores generados por IA», «Probar de nuevo con la IA» en una lista que
  quedó sin leer por falta de IA (R10.13).

**Atajos de arranque (computadora, con «Atajos de teclado»):** Esc cierra.

## 7. Las ofertas

En la pantalla del proveedor (pantalla 4), una parte más, «Ofertas», para quien tiene «Ver costos»
(R13.11).

**Muestra:** las ofertas vigentes, cada una con a qué vale (un producto o una marca), su porcentaje,
hasta cuándo, si la trajo una lista o se cargó a mano, quién la cargó y cuántos productos toca; y
aparte, las terminadas y las anuladas.

**Se puede, con «Cargar listas»:**

- «Cargar una oferta»: se elige un producto del proveedor (con el buscador de sus productos) o una
  de sus marcas, el porcentaje y la fecha de fin, obligatoria (R13.3). Si el producto ya tiene la
  oferta de su marca, dice que va a mandar la suya (R13.15). Antes de guardar se ve
  cuántos productos quedan en oferta y se confirma con «Poner en oferta 37 productos» (R13.6).
- Cambiar el porcentaje o la fecha de una vigente, y anularla, con la misma confirmación (R13.7).

**Vacía:** dice que el proveedor no tiene ofertas y que se cargan acá o llegan con su lista.

## 8. La lista propia

Está en Catálogo → Listas (pantalla 1), primera, como un proveedor más llamado «Lista propia»
(R14.1), para quien tiene «Productos propios y combos» (R14.6). Su pantalla es la del proveedor
(pantalla 4), con estas diferencias:

- No tiene CUIT, vendedor, teléfono ni correo, ni «Dar de baja», y no se le cambia el nombre. No
  figura en «Para comprar» (R14.7).
- No tiene «Cómo cobra» ni «Ofertas» (R14.7).
- Tiene «Bajar la planilla modelo» (R14.3), para cualquiera con «Cargar listas». En el celular, el
  botón dice solo «Planilla modelo», para que entre al lado de «Subir una lista».
- En sus productos, los servicios van marcados «Servicio», con su precio de venta en lugar del costo
  (R14.5).

**Vacía:** dice que acá van los productos propios y los servicios de la ferretería, y que se
empieza bajando la planilla modelo.

## 9. Lo que las etapas b y c suman a las pantallas 1 a 5

- **1. Listas:** un proveedor puede mostrar además «Con una pregunta», con un acceso al chat (R10.8);
  arriba se suma cuántos hay así, que filtra como los otros. Con «Ver costos», cada proveedor en
  dólares lo dice.
- **2. Subir una lista:** acepta también PDF con texto; un PDF escaneado, entero o en algunas
  páginas, se rechaza ahí mismo con su mensaje (R12.4). Mientras la IA escribe el lector, se ve «La IA está escribiendo el lector» en
  lugar del avance de filas, y si pregunta, se abre el chat (pantalla 6). Si no se pudo leer por
  falta de IA, dice cuál fue el motivo (R10.12).
- **3. Ver qué cambia:** en una lista de un lector generado, «Decile a la IA qué leyó mal» (R10.9).
  El resumen suma cuántos productos vienen en oferta, con su porcentaje y hasta cuándo (R13.9). Un
  costo en dólares se ve en dólares y en pesos (R15.5). Sin cotización cargada, en el lugar del
  botón de aplicar dice «Falta cargar la cotización del dólar», con un acceso a cargarla para quien
  puede (R15.4).
- **4. El proveedor:** en «Cómo cobra», la moneda: pesos o dólares (R15.1). La parte «Ofertas»
  (pantalla 7). En sus productos, el que está en oferta lo dice, con hasta cuándo.
- **5. Lectores:** de un lector generado, lo conversado, con «Ver costos» (R10.10).

## 10. Lo que las etapas b y c suman a Administración

- **Más → Administración → IA** (R11). **Muestra:** la clave, con solo sus últimos 4 caracteres, o
  «Sin clave»; el interruptor, lo gastado y el modelo de cada uno de los cinco usos, con el interruptor general (Zócalo 10 · R2.5, Zócalo 10 · R2.12; 06 · R13.7); el tope mensual en dólares; y lo gastado en
  el mes, en total y por uso, con el aviso al llegar al 80 % y al alcanzarlo. **Se puede:** con
  «Cambiar la clave de la IA», «Cambiar», «Quitar» y «Probar», que dice el resultado en el lugar
  (Zócalo 10 · R2.3; R11.4); con «Cambiar los ajustes», elegir el modelo de cada uso y cambiar el tope, que se
  guardan al cambiarlos, con «Deshacer» (Zócalo 10 · R2.5, Zócalo 10 · R2.6). La ve cualquiera con sesión, sin la clave.
- **La cotización del dólar,** entre los ajustes de precios (R15.3): el valor de ahora y desde
  cuándo. Con «Cambiar los ajustes», se escribe la nueva; antes de guardar se ve cuántos precios
  cambian y se confirma con «Cambiar N precios», como el redondeo.
- **Los números que se suman a los ajustes de las listas:** los intentos de la IA para corregir un
  lector (R10.4) y los días sin cambiar la cotización (R15.9).
- **Las anomalías nuevas** (R16.2), en su pantalla (Zócalo 06 · R9).
