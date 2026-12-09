# ADR-024: Una instalación por ferretería, y las extensiones bajadas de un catálogo

**Estado:** aceptado. **La decisión es de Zócalo:** está en el [ADR-021 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/technical/adr/ADR-021-one-installation-per-business-and-extensions.md)
(una instalación por negocio, el catálogo de extensiones firmado, las versiones en tren, la licencia y
las pruebas). Este ADR dice solo cómo la toma Ferrebress.

## Decisión, en Ferrebress

- **Una instalación por ferretería,** alojada por Ferrebress en la nube, a nombre de la ferretería
  (T102). Las copias de la base, la auditoría y las fotos de cada servidor son automáticas (T107).
- **El catálogo es el de Ferrebress:** un servicio de Ferrebress en la nube que guarda, firmadas por
  Ferrebress, las extensiones de Zócalo y las de Ferrebress (18 · R7.1). La clave privada que firma no
  vive en ningún servidor de una ferretería.
- **Las versiones:** cada versión de Ferrebress se publica con su juego de extensiones; las de Zócalo,
  con la versión de Zócalo que trae (ADR-025).
- **La «Hora de actualizar»,** fuera del horario del local, a las 3 de arranque (Zócalo 06 · R23.10).
- **El código de las extensiones pagas,** el día que se cobre, va en un repositorio privado, porque el
  de Ferrebress es público (ADR-014).

## Lo que falta decidir

- Lo que dice el ADR-021 de Zócalo: dónde viven el control de salud y el catálogo, cómo se guarda la
  clave que firma, quién firma las extensiones de Zócalo y cuándo se diseña una extensión que corra
  en su propio contenedor.
