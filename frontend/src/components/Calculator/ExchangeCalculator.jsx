import { useEffect } from "react";
import { Calculator } from "./Calculator";
import { CalculatorSkeleton } from "./CalculatorSkeleton";
import { useLocation, useNavigate } from "react-router-dom";
import { useCurrencies } from "../../context/useCurrencies";
import { useIdleRedirect } from "../../hooks/useIdleRedirect";
import { toast } from "react-toastify";
import { scrollToElement } from "../../utils/scroll.js";

export const ExchangeCalculator = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { loading, currencies } = useCurrencies();

  // ⏱️ Si el usuario pasa mucho tiempo sin interactuar en la calculadora,
  // lo llevamos al home en lugar de dejarlo varado en un 404 / estado roto.
  useIdleRedirect({
    pathToWatch: "/calculator",
    redirectTo: "/",
    idleMinutes: 10,
    // No arrancar el temporizador mientras se cargan las monedas
    enabled: !loading,
    onRedirect: () => {
      toast.info("Sesión de calculadora inactiva. Te llevamos al inicio.", {
        toastId: "calculator-idle-redirect",
      });
    },
  });

  // 1️⃣ FROM y TO (state tiene prioridad)
  const from = state?.from ?? "COP";
  const to = state?.to ?? "VES";
  const rate = state?.rate;

  // Si las monedas preseleccionadas no existen en el catálogo, ir al home
  useEffect(() => {
    if (loading || !currencies.length) return;
    const exists = (fiat) => currencies.some((c) => c.fiat === fiat);
    if (!exists(from) || !exists(to)) {
      navigate("/", { replace: true });
    }
  }, [loading, currencies, from, to, navigate]);

  useEffect(() => {
    const section = document.getElementById("calculator");
    scrollToElement(section, { block: "start" });
  }, []);

  // Skeleton mientras cargan las monedas (evita pantalla en blanco)
  if (loading) {
    return (
      <section
        id="calculator"
        className="w-full mx-auto px-2 md:px-4 py-8 md:py-12 mb-6 md:mb-12"
      >
        <div className="flex justify-center">
          <CalculatorSkeleton />
        </div>
      </section>
    );
  }

  return (
    <section
      id="calculator"
      className="w-full mx-auto px-2 md:px-4 py-8 md:py-12 mb-6 md:mb-12"
    >
      <div className="flex justify-center">
        <Calculator from={from} to={to} rate={rate} />
      </div>
    </section>
  );
};
