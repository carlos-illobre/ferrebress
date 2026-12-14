// El marco de la 1.5 (capítulo 00; frame.md § 7.2): lo que rodea cada pantalla y «Próximamente», que el
// armado de la aplicación pone en `views/v15/index.tsx`, el lugar de la cabecera donde cada pantalla
// pone sus botones y, en el celular, la barra de abajo donde pone su acción principal.
export { Frame, type FrameProps } from './Frame/Frame.tsx';
export { ScreenActions, ScreenBar } from './Header/ScreenActions.tsx';
export { OfflineStep } from './Notices/Notices.tsx';
