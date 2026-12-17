/**
 * Utilidades de scroll que respetan la preferencia de movimiento reducido
 * del usuario (`prefers-reduced-motion`).
 */

export const getScrollBehavior = () => {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return "auto";
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
};

export const scrollToElement = (element, options = {}) => {
  if (!element) return;

  element.scrollIntoView({
    ...options,
    behavior: getScrollBehavior(),
  });
};

export const scrollToSection = (id, options = {}) => {
  if (!id) return;

  scrollToElement(document.getElementById(id), options);
};
