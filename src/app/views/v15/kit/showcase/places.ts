// Dónde está cada pieza en la maqueta, para la página de muestra (diseño de los componentes, § 8): la
// vitrina del kit (`common/index.html`, `common/phone.html`) o la pantalla donde aparece.
import type { ComponentChildren } from 'preact';

// Una página de la maqueta (relativa a su carpeta), la pieza que se compara (un selector de su HTML) y,
// si hay que abrirla, lo que la abre, que es adonde se corre el marco.
export type Place = { page: string; piece?: string | undefined; near?: string | undefined };

export type ShowcasePiece = {
  name: string;
  pack: string;
  desktop?: Place;
  phone?: Place;
  sample?: (() => ComponentChildren) | undefined;
  // La hoja de su familia en cada dispositivo (el texto de la copia), que vale solo en su muestra (§ 8.3).
  sheets?: { desktop?: string; phone?: string } | undefined;
};

export const kit = (piece: string, near?: string): Place => ({
  page: 'common/index.html',
  piece,
  near,
});
export const phoneKit = (piece: string, near?: string): Place => ({
  page: 'common/phone.html',
  piece,
  near,
});
export const desktop = (screen: string, piece?: string): Place => ({
  page: `desktop/${screen}/index.html`,
  piece,
});
export const phone = (screen: string, piece?: string): Place => ({
  page: `phone/${screen}/index.html`,
  piece,
});
