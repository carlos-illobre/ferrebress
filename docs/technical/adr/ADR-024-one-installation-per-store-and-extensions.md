# ADR-024: Una instalación por ferretería; las extensiones, fuera de esta etapa

**Estado:** aceptado. La decisión genérica está en el [ADR-021 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-021-one-installation-per-business-and-extensions.md)
(una instalación por negocio, el catálogo de extensiones firmado, las versiones en tren, la licencia y
las pruebas), en pausa con Zócalo (ADR-025). Este ADR dice cómo la toma Ferrebress en esta etapa.

## Decisión, en Ferrebress

- **Una instalación por ferretería,** alojada por Ferrebress en la nube, a nombre de la ferretería
  (T102). Las copias de la base, la auditoría y las fotos de cada servidor son automáticas (T107).
- **Cada instalación tiene todo instalado:** no hay extensiones ni tienda en esta etapa. Lo que era
  una extensión es un permiso de rol, y el Administrador decide qué ve y usa cada rol (02 · R9).
- **La «Hora de actualizar»,** fuera del horario del local, a las 3 de arranque (Zócalo 06 · R23.10).

## Fuera de esta etapa

Vuelve con la tienda (18), si Carlos decide sumarla:

- **El catálogo de Ferrebress:** un servicio de Ferrebress en la nube que guarda, firmadas por
  Ferrebress, las extensiones de Zócalo y las de Ferrebress (18 · R7.1). La clave privada que firma no
  viviría en ningún servidor de una ferretería.
- **Las versiones de las extensiones:** cada versión de Ferrebress, con su juego de extensiones.
- **El precio de las extensiones,** y el código de las pagas en un repositorio privado, porque el de
  Ferrebress es público (ADR-014).

## Lo que falta decidir

- Lo que dice el ADR-021 de Zócalo sobre dónde vive el control de salud de cada instalación.
- Lo de la tienda, cuando vuelva: dónde vive el catálogo, cómo se guarda la clave que firma y cuándo
  se diseña una extensión que corra en su propio contenedor.
