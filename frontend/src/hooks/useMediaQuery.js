import { useState, useEffect } from "react";

/**
 * useMediaQuery
 *
 * Devuelve `true` cuando la media query indicada coincide.
 * Al vivir fuera del Provider puede importarse directamente y deja de
 * recrearse en cada render del contexto.
 *
 * @param {string} query - Media query CSS, ej. "(min-width: 768px)"
 * @returns {boolean}
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(query);

    const listener = () => setMatches(media.matches);

    media.addEventListener("change", listener);

    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}
