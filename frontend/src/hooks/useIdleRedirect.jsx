import { useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * Eventos que cuentan como "actividad de usuario" para reiniciar el
 * temporizador de inactividad.
 */
const ACTIVE_EVENTS = [
  "mousemove",
  "keydown",
  "click",
  "scroll",
  "touchstart",
  "pointermove",
];

/**
 * useIdleRedirect
 *
 * Monitorea la inactividad del usuario en una ruta concreta y, tras el
 * tiempo configurado sin interacción, redirige a una ruta de seguridad
 * (por defecto el home) usando `replace` para evitar bucles de "Atrás".
 *
 * Ideal para secciones como la calculadora, donde una sesión abandonada
 * no debe quedar varada en un 404 o en un estado inconsistente.
 *
 * @param {Object} options
 * @param {string} options.pathToWatch - Ruta pathname a vigilar (ej. "/calculator")
 * @param {string} options.redirectTo - Ruta destino al expirar la inactividad (ej. "/")
 * @param {number} options.idleMinutes - Minutos de inactividad antes de redirigir
 * @param {boolean} options.enabled - Activa/desactiva el comportamiento
 * @param {Function} options.onRedirect - Callback opcional justo antes de redirigir
 * @returns {{ resetTimer: Function, isWatching: boolean }}
 */
export function useIdleRedirect({
  pathToWatch = "/calculator",
  redirectTo = "/",
  idleMinutes = 10,
  enabled = true,
  onRedirect,
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const timerRef = useRef(null);
  const onRedirectRef = useRef(onRedirect);

  // Mantiene el callback actualizado sin recrear el temporizador en cada render
  useEffect(() => {
    onRedirectRef.current = onRedirect;
  }, [onRedirect]);

  const shouldWatch = enabled && pathname === pathToWatch;

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (typeof onRedirectRef.current === "function") onRedirectRef.current();
      navigate(redirectTo, { replace: true });
    }, idleMinutes * 60 * 1000);
  }, [navigate, redirectTo, idleMinutes]);

  // Reinicia el temporizador ante cualquier interacción del usuario
  useEffect(() => {
    if (!shouldWatch) return;

    resetTimer();

    const handler = () => resetTimer();

    ACTIVE_EVENTS.forEach((evt) =>
      window.addEventListener(evt, handler, { passive: true })
    );

    return () => {
      ACTIVE_EVENTS.forEach((evt) =>
        window.removeEventListener(evt, handler)
      );
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [shouldWatch, resetTimer]);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { resetTimer, isWatching: shouldWatch };
}
