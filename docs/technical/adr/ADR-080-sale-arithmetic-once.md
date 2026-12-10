# ADR-080: La cuenta de la venta, una sola vez, en el servidor y en la aplicación

**Estado:** propuesto (etapa 3, grupo G5)

## Contexto

La cuenta de una venta tiene muchos pasos (10 · R3.7): el importe exacto de cada renglón, el descuento del
cliente solo en los precios calculados, el descuento del renglón, el del total uno sobre otro, el recargo o
descuento de cada medio sobre su parte, y un redondeo único con dos casos (R3.8): sin recargo, lo puesto a
mano, el ítem libre y el servicio quedan exactos con su parte de los descuentos; con recargo, se redondea
todo. Después, la factura reparte lo del total entre las tasas de IVA (R10.11) y una devolución vale lo que se
pagó de verdad por eso (R15.5, R15.11).

La aplicación tiene que mostrar el total en menos de 100 ms sin preguntar al servidor (R1.9), y sin conexión
no puede preguntarle (R8). El servidor no puede creerle a la aplicación: un precio a mano, un descuento sobre
el tope o un total cambiado tienen que rechazarse (R1.6).

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| **Una sola regla en `src/shared/sales/` y `src/shared/payments/`, que usan la aplicación y el servidor** | La pantalla y el servidor dan siempre lo mismo; las pruebas de los escenarios corren una vez; sirve sin conexión | Lo compartido no puede importar nada del servidor ni de la vista |
| La cuenta solo en el servidor, la aplicación pregunta | Una sola verdad | Un viaje por cada renglón: no entra en los 100 ms y no anda sin conexión |
| Cada lado con su cuenta | Cada uno a su gusto | Dos cuentas que se separan con el tiempo; un centavo de diferencia rechaza una venta |

## Decisión

- **`src/shared/sales/`**, sin tecnología: `line.ts` (importe, descuento del cliente, del renglón y si queda
  por debajo del costo), `invoice.ts` (el contenido de la factura, R10.11) y `return-value.ts` (lo que vale lo
  devuelto, R15.5, R15.11). **La `Bill`** (lo que se redondea y lo exacto, con el descuento del total
  repartido) **y el reparto proporcional** viven en `src/shared/payments/` (`bill.ts`, `prorate.ts`), sin
  depender de la venta: los usan Cobrar (desde E4, con la cuenta corriente) y la venta (E5), y van en una
  tarea propia antes de las dos. `src/shared/payments/settle.ts` hace el recargo por medio y el redondeo (diseño de [payments](../modules/payments.md)). La plata en centavos
  `bigint` adentro de la cuenta (como `src/shared/pricing/`), y `number` entero en la API.
- **El importe de un renglón** es cantidad × precio (R3.1): con cantidades en centésimos (ADR-070) puede dar
  fracción de centavo, que se redondea al centavo, la mitad para arriba. Es la única vez que la cuenta redondea
  algo que no es el paso, y nunca llega a un peso.
- **El reparto en proporción** (lo del total entre renglones y tasas, el combo entre sus componentes, lo
  devuelto) es **de restos mayores**: cada parte se lleva su piso y los centavos que faltan van a las partes con
  mayor resto, en orden fijo. Así las partes suman exacto el total, que es lo cobrado (R10.11).
- **El servidor rehace la cuenta** con los precios que da `catalog` y los ajustes de ese momento. Con conexión,
  si un precio calculado o el total no coinciden con lo que vio la persona, contesta qué cambió y la pantalla lo
  muestra antes de cobrar de nuevo (como R2.12). Sin conexión, acepta lo cobrado (R8.4) y abre la anomalía si
  la diferencia pasa el ajuste o queda por debajo del costo.

## Consecuencias

- Los escenarios de la cuenta (10 · E040 a E056, E284 a E286, E316, E325 a E331, E149 a E152, E210, E228,
  E229; 13 · E25 a E27, E91, E92) son pruebas de `src/shared/`, más propiedades: las partes de un reparto suman
  el total; con recargo, el total es múltiplo del paso; sin recargo, lo exacto queda exacto.
- La aplicación baja `src/shared/sales/` con Vender (unos pocos KB).
- Cambiar la regla del redondeo o del reparto se hace en un solo lugar, y una venta ya cobrada no cambia
  porque guarda su cuenta (R9.5).
