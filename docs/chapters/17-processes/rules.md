# 17 · Procesos: reglas

Lo que Ferrebress pone en Procesos de Zócalo: los procesos del sistema que trae. El editor, los
permisos y todo lo demás son de Zócalo ([capítulo 12 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/12-processes/rules.md)).
Los números de las reglas son los mismos que en Zócalo.

**Estado:** reglas y pantallas aprobadas (etapa 1).

## 1. La pantalla

- **R1.5** **Lo último que se vio de un proceso, sin conexión** (Zócalo 12 · R1.5 se lee así en
  Ferrebress): queda solo mientras la aplicación siga abierta, sin guardarse en el dispositivo
  (Zócalo 08 · R4.5). Al recargar o al abrir la aplicación sin conexión, Procesos se ve como la
  pantalla común de sin conexión (Zócalo 00 · R4.4), sin lo último que se vio. Sin conexión, lo que
  se ve se baja como imagen; el PDF lo arma el servidor y necesita conexión.

## 6. Los procesos del sistema (punto «Los procesos que trae»)

- **R6.1** **La aplicación trae dibujados los procesos del sistema:** vender, cobrar, cerrar la
  caja, recibir mercadería y contar. Cada uno dice de qué permiso depende (Zócalo 12 · R6.5; 02 · R9.3):
  «contar» lo ve solo quien tiene «Conteos» (16); los demás, cualquiera que vea los procesos. Se dibujan al final, junto con el manual (constitución, etapa
  5), cuando las reglas ya no cambian.
- **R6.2** **Cualquier cambio lo adapta** (Zócalo 12 · R6.2): publicar un dibujo, cambiarle el nombre o
  cambiar para qué es. Desde ahí es del negocio: deja de decir «Viene con la aplicación» y una versión
  nueva no lo pisa (Zócalo 12 · R6.3).

## Escenarios

- **E56** **Dado** E39, **cuando** quien dibuja le cambia solo el nombre a «Cobrar», sin
  tocar el dibujo, **entonces** deja de decir «Viene con la aplicación», y una versión nueva con otro
  dibujo de «Cobrar» no lo pisa (R6.2).
- **E57** **Dado** un proceso abierto con conexión, **cuando** se corta la conexión con la aplicación
  abierta, **entonces** se sigue viendo lo último que se vio y se puede bajar como imagen, con «PDF» en
  gris porque necesita conexión; **y cuando** se recarga
  sin conexión, se ve la pantalla común de sin conexión (R1.5).

- **E39** **Dado** una instalación con los procesos del sistema cargados, **cuando** quien tiene
  «Ver procesos» abre Más → Procesos, **entonces** ve vender, cobrar, cerrar la caja, recibir
  mercadería y contar (si tiene «Conteos»), cada uno con «Viene con la aplicación».
- **E54** **Dado** una persona con «Ver procesos» y sin «Conteos», **cuando** abre Más → Procesos,
  **entonces** ve vender, cobrar, cerrar la caja y recibir mercadería, y no ve contar.
- **E41** **Dado** Zócalo 12 · E40 y una versión nueva de la aplicación con otros dibujos de «Vender» y de
  «Cobrar», **cuando** llega, **entonces** «Cobrar», que nadie tocó, queda con el dibujo nuevo, y
  «Vender» queda como lo dejó la ferretería, con «Ver el que trae la aplicación».
