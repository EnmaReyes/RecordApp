/**
 * Validación de variables de entorno críticas al arranque.
 * No rompe la app: deja un aviso claro en consola si falta alguna.
 */
const REQUIRED_ENV = [
  "VITE_API_URL",
  "VITE_URLDB",
  "VITE_BASE_URL",
  "VITE_GOOGLE_CLIENT_ID",
];

export function validateEnv() {
  const missing = REQUIRED_ENV.filter((key) => !import.meta.env[key]);

  if (missing.length > 0) {
    console.warn(
      `⚠️ Faltan variables de entorno: ${missing.join(", ")}. Revisa frontend/.env`,
    );
  }

  return missing;
}
