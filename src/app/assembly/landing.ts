// Lo que vende la entrada de la ferretería (sign-in.md § 18.2; 01 · R7.1): la promesa, las tres
// funcionalidades y las tres características técnicas, cada una con su «?», con los textos de la maqueta
// (docs/design/mockups/v15/desktop|phone/sign-in/). El módulo `sign-in` es genérico y no los nombra: los
// recibe con `provideLanding`, que llega con la entrada de la 1.5 en E1b (E1b.02), junto con la foto del
// local (`scene`) y la venta de muestra (`showcase`), que es un componente de la vista.

// `line`: lo que se lee a la vista; `help`: el porqué, en su «?».
export type LandingPoint = { title: string; line: string; help: string };

export const landing = {
  promise: {
    eyebrow: 'El sistema del mostrador',
    title: 'Vendé en segundos, con los precios siempre al día.',
    line: 'Ventas, precios, stock y caja en el celular y en la compu.',
  },
  phoneSubtitle: 'Vendé en segundos, con precios siempre al día.',
  features: [
    {
      title: 'Vender en segundos',
      line: 'Buscá o escaneá, cobrá con cualquier medio y la factura sale sola.',
      help: 'Buscás por nombre o escaneás el código, y cobrás en efectivo, transferencia, tarjeta o cuenta corriente. La factura de ARCA, A o B, se emite sola al cobrar y nunca frena el mostrador.',
    },
    {
      title: 'Precios siempre al día',
      line: 'Llega la lista del proveedor y tus precios se recalculan con tu margen.',
      help: 'Subís la lista del proveedor y cada costo nuevo pasa al precio con el margen de cada producto, el IVA y el redondeo que elijas.',
    },
    {
      title: 'Saber cómo va el negocio',
      line: 'El stock, qué hay que comprar, la caja y la ganancia del día.',
      help: 'Lo que se vende baja del stock y lo que se recibe, sube. «Para comprar» junta lo que está por debajo del mínimo, la caja se cierra a ciegas y «Cómo va el negocio» muestra ventas, gastos y ganancia.',
    },
  ],
  technical: [
    {
      title: 'Sigue vendiendo sin internet',
      line: 'Si se corta, el mostrador sigue atendiendo. Todo se manda solo cuando vuelve.',
      help: 'Con «Trabajar sin conexión» prendido, se vende, se cobra y se cierra la caja aunque no haya internet. Lo hecho queda guardado en el equipo y sale solo, en orden, apenas vuelve la conexión.',
    },
    {
      title: 'El celular y la compu, juntos',
      line: 'Tu celular es el lector de códigos y la cámara de la compu. Para entrar, le apuntás al código.',
      help: 'Vinculás tu celular con la compu: lo que escaneás o fotografiás con el celular aparece en la compu. Y para entrar a la compu, apuntás el celular a su código y ponés la huella.',
    },
    {
      title: 'La IA lee cualquier lista',
      line: 'Subí la planilla del proveedor como venga: la aplicación la entiende sola.',
      help: 'Subís el Excel, el CSV o el PDF tal como lo manda el proveedor. Si es un formato nuevo, la aplicación arma sola cómo leerlo, comprueba lo que leyó y lo recuerda para la próxima.',
    },
  ],
} satisfies {
  promise: { eyebrow: string; title: string; line: string };
  phoneSubtitle: string;
  features: LandingPoint[];
  technical: LandingPoint[];
};
