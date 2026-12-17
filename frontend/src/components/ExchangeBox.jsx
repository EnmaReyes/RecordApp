import React, { useState, useMemo } from "react";
import { useCurrencies } from "../context/useCurrencies.js";
import ExchangeCard from "./ExchangeCards.jsx";
import WhatsAppButton from "./WhatsAppButton.jsx";
import NeonModeSwitchFlag from "./FromSwitchTo.jsx";
import { CopyRatesButton } from "./CopyRatesButton.jsx";
import { useCallback } from "react";
import {
  IoIosArrowDropdownCircle,
  IoIosArrowDropupCircle,
} from "react-icons/io";

const ExchangeBox = () => {
  const { currencies, loading } = useCurrencies();
  const [calculatedRates, setCalculatedRates] = useState([]);
  const [modes, setModes] = useState({});
  const [visibleFiat, setVisibleFiat] = useState(null);

  const handleRateCalculated = useCallback(({ from, to, rate }) => {
    setCalculatedRates((prev) => {
      const existing = prev.find((r) => r.from === from && r.to === to);

      if (existing && existing.rate === rate) {
        return prev;
      }

      if (existing) {
        return prev.map((r) =>
          r.from === from && r.to === to ? { from, to, rate } : r,
        );
      }

      return [...prev, { from, to, rate }];
    });
  }, []);

  /* ===== Calcular rates para WhatsApp directamente ===== */
  const ratesForWhatsApp = useMemo(() => {
    const map = {};

    // función auxiliar para buscar la tasa en calculatedRates
    const getRate = (from, to) => {
      const found = calculatedRates.find((r) => r.from === from && r.to === to);
      return found ? found.rate : null;
    };

    // asignar claves específicas
    map.COL = getRate("COP", "VES");
    map.MEX = getRate("MXN", "VES");
    map.PER = getRate("PEN", "VES");
    map.CHL = getRate("CLP", "VES");
    map.BRA = getRate("BRL", "VES");
    map.ARG = getRate("ARS", "VES");
    map.ESP = getRate("EUR", "VES");
    map.URU = getRate("UYU", "VES");
    map.USD = getRate("USD", "VES");
    map.VEN_COL = getRate("VES", "COP");
    map.PAN = getRate("PAN", "VES");

    return map;
  }, [calculatedRates]);

  const allPairs = useMemo(() => {
    const pairs = [];
    for (const dataFrom of currencies) {
      for (const dataTo of currencies) {
        if (dataFrom.fiat === dataTo.fiat) continue;
        pairs.push({
          from: dataFrom.fiat,
          to: dataTo.fiat,
          buyPrice: dataFrom.buyPrice,
          baseBuy: dataTo.buyPrice,
          baseSell: dataTo.sellPrice,
        });
      }
    }
    return pairs;
  }, [currencies]);

  if (loading || currencies.length === 0)
    return (
      <div
        id="tasas"
        className="flex min-h-[60vh] w-full items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <div className="text-center text-white/70">
          <div
            className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent"
            aria-hidden="true"
          />
          <p className="text-sm">Cargando tasas...</p>
        </div>
      </div>
    );

  const handleToggleVisible = (fiat) => {
    setVisibleFiat((prev) => (prev === fiat ? null : fiat));
  };
  const handleModeChange = (fiat, newMode) => {
    setModes((prev) => ({ ...prev, [fiat]: newMode }));
  };
  return (
    <div
      id="tasas"
      className="flex flex-col justify-center gap-5 w-max mb-12 mx-auto"
    >
      {currencies.map((baseFiat) => (
        <div key={baseFiat.id} id={baseFiat.fiat}>
          <div className="flex md:flex-row flex-col justify-center items-center w-full md:mb-8 mb-4">
            <div className="flex flex-col items-center gap-4 text-xl font-bold text-white">
              <NeonModeSwitchFlag
                mode={modes[baseFiat.fiat] || ""}
                setMode={(newMode) => handleModeChange(baseFiat.fiat, newMode)}
                baseFiat={baseFiat}
              />
              <button
                type="button"
                onClick={() => handleToggleVisible(baseFiat.fiat)}
                aria-label={
                  visibleFiat === baseFiat.fiat
                    ? `Ocultar tasas de ${baseFiat.fiat}`
                    : `Mostrar tasas de ${baseFiat.fiat}`
                }
                aria-expanded={visibleFiat === baseFiat.fiat}
                aria-controls={`tasas-grid-${baseFiat.fiat}`}
                className="text-3xl cursor-pointer flex items-center justify-center 
             transition-transform duration-200 hover:scale-110 
             text-cyan-400 hover:text-cyan-300 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {visibleFiat === baseFiat.fiat ? (
                  <IoIosArrowDropupCircle
                    className="drop-shadow-md"
                    aria-hidden="true"
                  />
                ) : (
                  <IoIosArrowDropdownCircle
                    className="drop-shadow-md"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
            {visibleFiat === baseFiat.fiat && (
              <div className="md:absolute md:right-60 mt-2 md:mt-0">
                <CopyRatesButton
                  baseFiat={baseFiat.fiat}
                  mode={modes[baseFiat.fiat] || ""}
                  allPairs={allPairs}
                  calculatedRates={calculatedRates}
                />
              </div>
            )}
          </div>

          {/* 🧩 GRID DE CARDS */}
          {visibleFiat === baseFiat.fiat && (
            <div
              id={`tasas-grid-${baseFiat.fiat}`}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 justify-items-center"
            >
              {allPairs
                .filter((pair) =>
                  (modes[baseFiat.fiat] || "") === "para"
                    ? pair.to === baseFiat.fiat
                    : pair.from === baseFiat.fiat,
                )
                .map((pair) => (
                  <ExchangeCard
                    key={`${pair.from}-${pair.to}`}
                    from={pair.from}
                    to={pair.to}
                    buyPrice={pair.buyPrice}
                    baseBuy={pair.baseBuy}
                    baseSell={pair.baseSell}
                    initialMargin={pair.from === "BRL" ? 7 : 9}
                    onRateCalculated={handleRateCalculated}
                  />
                ))}
            </div>
          )}
        </div>
      ))}

      <WhatsAppButton rates={ratesForWhatsApp} />
    </div>
  );
};

export default ExchangeBox;
