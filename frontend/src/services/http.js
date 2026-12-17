import axios from "axios";
import { clearAuthStorage } from "../utils/authStorage.js";

/**
 * Cliente HTTP único del frontend.
 *
 * - Timeout razonable para no dejar peticiones colgadas.
 * - Adjunta el JWT automáticamente si existe en localStorage.
 * - Ante un 401 limpia la sesión, avisa al provider y vuelve al home.
 */
export const http = axios.create({
  timeout: 15000,
});

// Evita ejecutar la limpieza/redirección varias veces si llegan varios 401 seguidos
let unauthorizedHandled = false;

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("jwt");

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401 && !unauthorizedHandled) {
      unauthorizedHandled = true;

      clearAuthStorage();
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));

      if (window.location.pathname !== "/") {
        window.location.replace("/");
      }

      // Permite volver a manejar un 401 futuro si el usuario inicia sesión de nuevo
      window.setTimeout(() => {
        unauthorizedHandled = false;
      }, 3000);
    }

    return Promise.reject(error);
  },
);

export default http;
