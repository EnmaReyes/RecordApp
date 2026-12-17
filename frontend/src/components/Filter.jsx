import React, { useEffect, useState } from "react";
import ReactCountryFlag from "react-country-flag";
import { FIAT_FLAGS, FIAT_NAMES } from "../constants/fiats.js";

const STICKY_POINT = 1500;

const Filter = () => {
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    let frameId = null;

    const update = () => {
      frameId = null;
      setIsSticky(window.scrollY > STICKY_POINT);
    };

    const onScroll = () => {
      // Evita múltiples lecturas de scrollY por frame
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return (
    <div
      className={`
        flex gap-3
        transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)]
        
        /* ==== MOBILE ==== */
        ${
          isSticky
            ? `
              fixed left-3 top-0 flex-col
              opacity-100 translate-x-0
              h-full justify-center 
            `
            : `
              flex-row
              opacity-0 -translate-x-6
              absolute
            `
        }
        
        /* ==== DESKTOP ==== */
        md:static
        md:flex md:flex-row
        md:opacity-100
        md:translate-x-0
      `}
      style={{ zIndex: 999 }}
    >
      {Object.entries(FIAT_FLAGS).map(([fiat, countryCode]) => (
        <a
          key={fiat}
          href={`#${fiat}`}
          aria-label={`Ver cotizaciones de ${FIAT_NAMES?.[fiat] ?? fiat}`}
          title={FIAT_NAMES?.[fiat] ?? fiat}
          className="cursor-pointer transition-transform duration-300 textanimate"
        >
          <ReactCountryFlag
            countryCode={countryCode}
            svg
            className="text-4xl"
            aria-hidden="true"
          />
        </a>
      ))}
    </div>
  );
};

export default Filter;
