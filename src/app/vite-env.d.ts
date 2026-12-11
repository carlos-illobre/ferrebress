// Lo que Vite le agrega a la aplicación al construirla (vite.config.ts).
interface ImportMetaEnv {
  readonly VITE_APP_VERSION: string;
  // Dónde sirve la maqueta el servidor de desarrollo; en el armado no está.
  readonly VITE_MOCKUP?: string;
}
