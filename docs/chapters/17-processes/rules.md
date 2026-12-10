# 17 · Procesos: reglas

Lo que Ferrebress pone en Procesos de Zócalo: los procesos del sistema que trae. El editor, los
permisos y todo lo demás son de Zócalo ([capítulo 12 de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/12-processes/rules.md)).
Los números de las reglas son los mismos que en Zócalo.

**Estado:** reglas y pantallas aprobadas (etapa 1).

## 6. Los procesos del sistema (punto «Los procesos que trae»)

- **R6.1** **La aplicación trae dibujados los procesos del sistema:** vender, cobrar, cerrar la
  caja, recibir mercadería y contar. Cada uno dice de qué permiso depende (Zócalo 12 · R6.5; 02 · R9.3):
  «contar» lo ve solo quien tiene «Conteos» (16); los demás, cualquiera que vea los procesos. Se dibujan al final, junto con el manual (constitución, etapa
  5), cuando las reglas ya no cambian.

## Escenarios

- **E39** **Dado** una instalación con los procesos del sistema cargados, **cuando** quien tiene
  «Ver procesos» abre Más → Procesos, **entonces** ve vender, cobrar, cerrar la caja, recibir
  mercadería y contar (si tiene «Conteos»), cada uno con «Viene con la aplicación».
- **E54** **Dado** una persona con «Ver procesos» y sin «Conteos», **cuando** abre Más → Procesos,
  **entonces** ve vender, cobrar, cerrar la caja y recibir mercadería, y no ve contar.
- **E41** **Dado** Zócalo 12 · E40 y una versión nueva de la aplicación con otros dibujos de «Vender» y de
  «Cobrar», **cuando** llega, **entonces** «Cobrar», que nadie tocó, queda con el dibujo nuevo, y
  «Vender» queda como lo dejó la ferretería, con «Ver el que trae la aplicación».
