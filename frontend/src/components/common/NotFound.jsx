import { Navigate } from "react-router-dom";

/**
 * NotFound
 * Ruta de fallback para cualquier URL que no coincida con las definidas.
 *
 * En lugar de mostrar una pantalla en blanco o un 404 sin control,
 * redirige de forma inmediata y limpia al home (`/`) sin dejar entrada
 * en el historial del navegador, de modo que el botón "Atrás" no
 * devuelva al usuario a la ruta inexistente.
 */
export default function NotFound() {
  return <Navigate to="/" replace />;
}
