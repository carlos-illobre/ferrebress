// El filtro «Vía IA» de Quién hizo qué (Zócalo 05 · R7.4): lo ve todo el que ve Quién hizo qué, pero
// solo si está la parte de conectar una IA (el módulo `mcp`), que lo ofrece al arrancar. Sin ella no
// hay nada hecho vía IA que buscar.
import { createStore, useStore } from '../../platform/store.ts';

const offered = createStore(false);

// Lo llama `mcp` al arrancar; `false`, para las pruebas.
export const offerViaAiFilter = (on = true) => offered.set(on);
export const useViaAiOffered = () => useStore(offered);
