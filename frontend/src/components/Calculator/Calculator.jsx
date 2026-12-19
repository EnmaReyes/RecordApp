import { useState, useMemo, useEffect } from "react";
import {
  calculateGeneral,
  calculateCOPtoFiat,
  formatRate,
} from "../../utils/exchangeRates.js";
import { useCurrencies } from "../../context/useCurrencies.js";
import Marginrates from "../Marginrates.jsx";
import CurrencySelector from "../../utils/CurrencySelector.jsx";
import { CopyCalculatorButton } from "../CopyRatesButton.jsx";
import { CgArrowsExchangeAltV } from "react-icons/cg";
import { RoleGuard } from "../GoogleLogin/PrivateRoute.jsx";
/* ------------------ Utils ------------------ */
const formatNumber = (num = 0) =>
  new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);

const formatPrice = (price) => (price ? parseFloat(price).toFixed(2) : "0.00");

/* ------------------ Debounce Hook ------------------ */
const useDebounce = (value, delay = 200) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
};

export const Calculator = ({ from, to }) => {
  const { currencies, auth } = useCurrencies();

  const [fromFiat, setFromFiat] = useState(from ?? "");
  const [toFiat, setToFiat] = useState(to ?? "");

  // Estados bidireccionales
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");

  /* ------------------ Margin (CONTROLADO) ------------------ */
  const getDefaultMargin = (fiat) => (fiat === "BRL" ? 7 : 9);

  const [margin, setMargin] = useState(getDefaultMargin(fromFiat));
  const debouncedMargin = useDebounce(margin, 180);

  const resetAmounts = () => {
    setFromAmount("");
    setToAmount("");
  };

  const handleFromFiatChange = (nextFiat) => {
    setFromFiat(nextFiat);
    setMargin(getDefaultMargin(nextFiat));
    resetAmounts();
  };

  const handleToFiatChange = (nextFiat) => {
    setToFiat(nextFiat);
    resetAmounts();
  };

  /* ------------------ Monedas ------------------ */
  const fromCurrency = useMemo(
    () => currencies.find((c) => c.fiat === fromFiat),
    [currencies, fromFiat],
  );

  const toCurrency = useMemo(
    () => currencies.find((c) => c.fiat === toFiat),
    [currencies, toFiat],
  );

  /* ------------------ RATE ------------------ */
  const rate = useMemo(() => {
    if (!fromCurrency || !toCurrency) return null;

    const marginDecimal = debouncedMargin / 100;

    if (fromFiat === "COP") {
      return calculateCOPtoFiat(
        fromCurrency.buyPrice,
        toCurrency.sellPrice,
        marginDecimal,
      );
    }

    return calculateGeneral(
      toCurrency.sellPrice,
      fromCurrency.buyPrice,
      marginDecimal,
    );
  }, [fromCurrency, toCurrency, fromFiat, debouncedMargin]);

  /* --------- HANDLERS BIDIRECCIONALES --------- */
  const handleFromChange = (value) => {
    const numValue = parseFloat(value) || 0;
    setFromAmount(value);

    if (rate && value) {
      const calculated = fromFiat === "COP" ? numValue / rate : numValue * rate;
      setToAmount(formatNumber(calculated));
    } else {
      setToAmount("");
    }
  };

  const handleToChange = (value) => {
    const numValue = parseFloat(value) || 0;
    setToAmount(value);

    if (rate && value) {
      const calculated = fromFiat === "COP" ? numValue * rate : numValue / rate;
      setFromAmount(formatNumber(calculated));
    } else {
      setFromAmount("");
    }
  };

  const handleSwap = () => {
    setFromFiat(toFiat);
    setToFiat(fromFiat);
    setMargin(getDefaultMargin(toFiat));
    resetAmounts();
  };

  return (
    <div className="w-full max-w-full sm:max-w-lg md:max-w-2xl mx-auto px-4">
      {/* Header */}
      <div className="mb-4 sm:mb-6 flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-300">
          Conversor de Monedas
        </h2>
      </div>

      {/* Card */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900/80 via-blue-900/60 to-slate-900/80 backdrop-blur-xl border border-cyan-400/20 shadow-2xl text-white">
        {/* ===== TOP SECTION: FROM ===== */}
        <div className="p-4 md:p-8 border-b border-cyan-400/10 space-y-3">
          <label
            htmlFor="calculator-from-amount"
            className="text-xs font-semibold text-cyan-300 uppercase tracking-wide block"
          >
            Enviar
          </label>

          <div className="flex items-center gap-3">
            {/* Moneda Selector */}
            <div className="relative flex-shrink-0 w-20 sm:w-24">
              <CurrencySelector
                value={fromFiat}
                currencies={currencies}
                onChange={handleFromFiatChange}
              />
            </div>

            {/* Amount Input */}
            <input
              id="calculator-from-amount"
              type="text"
              inputMode="numeric"
              placeholder="0"
              aria-label={`Cantidad a enviar en ${fromFiat}`}
              value={fromAmount}
              onChange={(e) => handleFromChange(e.target.value)}
              className="flex-1 min-w-0 bg-transparent border-0 text-right text-cyan-300 placeholder-cyan-300/30 font-bold py-2 outline-none focus:text-cyan-100 text-xl sm:text-2xl md:text-3xl"
            />
          </div>

          {/* Price Info */}
          {fromCurrency && (
            <div className="flex text-xs text-cyan-300/60">
              <span>Precio Compra: {formatPrice(fromCurrency.buyPrice)}</span>
            </div>
          )}
        </div>

        {/* ===== MIDDLE SECTION: SWAP & RATE ===== */}
        <div className="px-4 sm:px-6 md:px-8 py-3 sm:py-4 flex items-center justify-between border-b border-cyan-400/10 gap-2">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Intercambiar monedas"
            title="Intercambiar monedas"
            className="bg-gradient-to-r from-cyan-500/60 to-blue-500/60 hover:from-cyan-500 hover:to-blue-500 text-white p-2 rounded-full transition transform hover:scale-105 shadow-lg flex-shrink-0"
          >
            <CgArrowsExchangeAltV
              size={20}
              className="sm:w-7 sm:h-7"
              aria-hidden="true"
            />
          </button>

          {rate && (
            <div className="text-center flex-1 min-w-0">
              <p className="text-xs text-cyan-300/70 mb-0.5">Tasa</p>
              <p className="text-base sm:text-lg md:text-xl font-bold text-cyan-300">
                {formatRate(rate)}
              </p>
            </div>
          )}

          {rate && toAmount && (
            <CopyCalculatorButton
              fromAmount={fromAmount}
              fromFiat={fromFiat}
              toAmount={toAmount}
              toFiat={toFiat}
              rate={rate}
            />
          )}
        </div>

        {/* ===== BOTTOM SECTION: TO ===== */}
        <div className="p-4 sm:p-6 md:p-8 space-y-3">
          <label
            htmlFor="calculator-to-amount"
            className="text-xs font-semibold text-cyan-300 uppercase tracking-wide block"
          >
            Recibir
          </label>
          <div className="flex items-center gap-3">
            {/* Moneda Selector */}
            <div className="relative flex-shrink-0 w-20 sm:w-24">
              <CurrencySelector
                value={toFiat}
                currencies={currencies}
                onChange={handleToFiatChange}
              />
            </div>

            {/* Amount Output */}
            <input
              id="calculator-to-amount"
              type="text"
              inputMode="numeric"
              placeholder="0"
              aria-label={`Cantidad a recibir en ${toFiat}`}
              value={toAmount}
              onChange={(e) => handleToChange(e.target.value)}
              className="flex-1 min-w-0 bg-transparent border-0 text-right text-blue-300 placeholder-blue-300/30 font-bold py-2 outline-none focus:text-blue-100 text-xl sm:text-2xl md:text-3xl"
            />
          </div>

          {/* Price Info */}
          {toCurrency && (
            <div className="flex text-xs text-cyan-300/60">
              <span>Precio Venta: {formatPrice(toCurrency.sellPrice)}</span>
            </div>
          )}
        </div>

        {/* ===== MARGIN SECTION ===== */}
        <RoleGuard allowedRoles={["admin"]}>
          {rate && (
            <div className="px-4 sm:px-6 md:px-8 py-3 sm:py-4 border-t border-cyan-400/10 bg-white/5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-cyan-300/70 font-semibold">
                  Margen Aplicado
                </p>
                <p className="text-xs sm:text-sm font-bold text-blue-300">
                  {margin}%
                </p>
              </div>
              <Marginrates margin={margin} onChangeMargin={setMargin} />
            </div>
          )}
        </RoleGuard>

        {/* Footer Info */}
        <div className="text-xs text-cyan-300/60 text-center p-2 sm:p-3 bg-white/5 border-t border-cyan-400/10">
          Tasas actualizadas cada minuto • Operador:{" "}
          {!auth
            ? "Record Exchange"
            : auth?.companyName?.toUpperCase() || "RECORD"}
        </div>
      </div>
    </div>
  );
};
