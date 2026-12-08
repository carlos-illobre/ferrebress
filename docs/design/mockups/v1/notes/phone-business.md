# Notas del celular · Caja y Negocio (capítulo 14)

Pantallas del bloque «business» en `phone/`, a 390 × 844, con el kit del celular y los mismos datos de
ejemplo que la computadora: hoy es martes 8/12/2026 a las 11:32; la caja está abierta desde ayer a las
20:12 con $ 20.000 de fondo; debería haber $ 117.500 y, si se cuentan $ 116.300, «Faltan $ 1.200»,
que pasa el tope de $ 1.000.

| Id | Pantalla | Dónde está en el menú |
|---|---|---|
| `cash-register` | Caja | Vender → pestaña Caja |
| `close-register` | Cerrar la caja | Se abre desde Caja (vuelve a Caja) |
| `register-closings` | Cierres | Vender → pestaña Cierres |
| `overview` | Negocio · Resumen | Negocio |
| `business-sales` | Negocio · Ventas | Negocio |
| `business-purchases` | Negocio · Compras | Negocio |
| `inventory` | Negocio · Inventario | Negocio |
| `expenses` | Negocio · Gastos | Negocio |
| `accountant` | Negocio · Para el contador | Negocio |

## Para el kit (lo tiene que hacer quien arma el kit)

- **Registrar los 9 ids en `phone/ready.js`.** `FB.go` solo navega a los ids que están ahí, y yo no
  podía tocarlo. Por eso `cash-register/cash.js` y `overview/business.js` agregan los ids a
  `window.FB_READY` antes de que cargue `phone-frame.js`. Cuando estén registrados, hay que borrar ese
  agregado: es un bloque de cuatro líneas al principio de cada archivo, marcado con un comentario.
- **Piezas que conviene pasar al kit**, porque otros bloques las van a necesitar:
  - De `overview/business.css` y `business.js`:
    - la tarjeta de número (`bz-kpi`), con su explicación al tocar y las comparaciones;
    - la tarjeta con tabla (`bz-card`), con «Planilla»;
    - los renglones con un valor y un valor chico (`bz-rows`);
    - el gráfico de barras, donde se toca una barra para ver su valor;
    - la barra del período, con el control segmentado.
  - De `cash-register/cash.css`, las opciones grandes con radio (`cr-options`).
  - De `close-register`, el contador de billetes con más y menos (`qty`).
- **Permisos finos.** En el kit las personas son dos, así que cada pantalla simula los permisos con el
  panel «Estados»:
  - «Permisos en la caja»: `?caja=all|close|move|view|adjust`.
  - «Permisos en Negocio»: `?perms=profit|business|debt|expenses`.

  Si la pantalla no tiene permiso para una pestaña, la saco y vuelvo a ubicar la tinta debajo de la
  pestaña elegida.

## Estados que se pueden ver (panel «Estados» o en la dirección)

- **Caja**:
  - `?since=old`: la caja quedó abierta de otro día;
  - `?since=unsent`: un cierre sin enviar;
  - `?mov=empty`: sin movimientos;
  - sin conexión: se registra igual y no se puede anular.
- **Cerrar la caja**:
  - `?step=1…5`, `&counted=116300`;
  - `?race=other`: otra persona cerró antes;
  - sin conexión: tres pasos y el cierre queda sin enviar;
  - sin nada que cerrar.
- **Cierres**:
  - `?open=c1`: abre un cierre;
  - `?closings=empty`.
- **Negocio**:
  - `?biz-data=full|empty|loading|short`;
  - los permisos de arriba.

## Por pantalla, lo que conviene que Carlos mire

- **Caja**:
  - «Debería haber en efectivo» va arriba, grande. Si se toca, explica la cuenta.
  - Debajo, los cuatro medios electrónicos en una grilla de 2 × 2.
  - Retiro, Gasto e Ingreso son tres botones iguales sobre «Cerrar la caja», que es el principal.
  - El «Ajuste de caja» está en el «…» de arriba, porque se usa poco.
  - Al agregar un movimiento, el número cambia con una animación corta y aparece «Deshacer».
- **Cerrar la caja**:
  - Son cinco pasos, de a uno por pantalla, con «Paso N de 5».
  - Contar los billetes es una ayuda que se despliega; si no, se escribe el total directamente.
  - La diferencia aparece en una franja de color con el monto grande.
  - Al guardar, el resumen se manda por WhatsApp. Se elige a quién y no se manda nada solo.
  - Si se sale a mitad del cierre, la pantalla pregunta antes.
- **Cierres**:
  - Es una lista de tarjetas con la diferencia en una pastilla de color.
  - Cada cierre se abre en una página entera.
  - El ajuste se hace desde el pie y aclara que «El cierre no cambia: el ajuste va a la caja
    abierta».
- **Resumen**:
  - Arriba, las frases en la tarjeta verde oscura.
  - El gráfico se puede cambiar por una tabla.
  - Cada número tiene sus dos comparaciones: contra el período anterior y contra el año pasado.
- **Ventas**:
  - El reparto se ve de a una tabla por vez: Medio, Persona, Día u Hora, con un control
    segmentado.
  - En «Lo que más se vende», la segunda cifra va debajo del nombre, para que el nombre no se corte.
- **Compras**:
  - Primero «En el período» y después «A hoy», con títulos para que no se mezclen.
  - Lo vencido y el saldo a favor van aparte, como en la computadora.
- **Inventario**:
  - Una nota fija avisa que el período no aplica a esta pestaña.
  - Los productos «sin contar» están en una tarjeta que lleva a Stock.
- **Gastos**:
  - Los gastos de todos los meses para confirmar van primero, con su importe editable y
    «Confirmar».
  - «Nuevo gasto» es una hoja entera.
  - Anular no pide motivo (R14.5).
- **Para el contador**:
  - En vez del período se elige el mes.
  - Cada comprobante es un bloque con Neto, IVA por alícuota y Total, uno debajo del otro, sin tablas
    anchas.

## Reglas que me parecieron malas para el celular

1. **Caja y Cierres como pestañas de Vender.** La tira de pestañas de Vender queda larga, y Caja y
   Cierres quedan fuera de la pantalla hasta que se desliza. Propongo un acceso directo a «Caja» en
   «Más», o que Vender muestre un botón «Caja» en el encabezado.
2. **Negocio tiene muchas pestañas.** Son seis de Negocio más tres de otros capítulos (Clientes,
   Proveedores y «Lo que no se vendió»), y la tira no entra. Propongo dejar a la vista las seis de
   Negocio y llevar el resto a un «Más» dentro de la tira.
3. **Dos comparaciones por número.** Se pide contra el período anterior y contra el año pasado, y en
   las tarjetas chicas quedan apretadas. Propongo que en el celular se vea una sola, la del período
   anterior, y que la otra aparezca en la explicación al tocar.
4. **Las tablas de «Para el contador».** Muchas columnas no entran a lo ancho. Lo resolví con un
   bloque por comprobante. Propongo que la regla diga que en el celular el detalle completo va solo
   en la planilla.
5. **La ayuda para contar los billetes tiene 14 renglones** (10 billetes y 4 monedas), y hay que
   desplazarse. Propongo mostrar solo los billetes más usados y dejar el resto en «Más billetes y
   monedas».
6. **Gastos para confirmar arriba de todo.** Empujan los totales hacia abajo. Propongo mostrarlos en
   una franja que diga «3 gastos para confirmar» y que se abra al tocarla.
7. **El mensaje de WhatsApp del cierre es largo**, y en la hoja se corta. Propongo que el mensaje
   lleve solo el contado, la diferencia y el enlace, y que el resto esté en el PDF.
8. **Las categorías de gasto.** «Publicidad» aparece como agregada por el administrador, igual que
   en la computadora (E102). Las categorías en chips entran bien hasta unas 8. Si son más, conviene
   una lista con búsqueda.
