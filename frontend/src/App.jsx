import { Suspense, lazy, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Layout } from "./Layout.jsx";
import ExchangeHero from "./components/ExchangeHero";
import CurrencyTable from "./components/CurrencyTable";
import ExchangeBox from "./components/ExchangeBox";
import Filter from "./components/Filter";
import { ToastContainer } from "react-toastify";
import { useCurrencies } from "./context/useCurrencies";
import { CalculatorSkeleton } from "./components/Calculator/CalculatorSkeleton";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import PWAInstallButton from "./components/PWAInstallButton";
import UpdateNotification from "./components/UpdateNotification";
import NotFound from "./components/common/NotFound";
import { scrollToSection } from "./utils/scroll.js";

// La calculadora se carga bajo demanda para reducir el bundle inicial
const ExchangeCalculator = lazy(() =>
  import("./components/Calculator/ExchangeCalculator.jsx").then((module) => ({
    default: module.ExchangeCalculator,
  })),
);

const Home = () => {
  const { fetchData, loading, updateOneFiatApi } = useCurrencies();
  const location = useLocation();
  const navigate = useNavigate();

  // Consume el destino de scroll enviado al navegar desde otra ruta
  // (Header/MobileNavbar → "/" con state.scrollTo) y limpia el estado
  // para no repetir el scroll al volver atrás.
  useEffect(() => {
    const targetId = location.state?.scrollTo;
    if (!targetId) return;

    scrollToSection(targetId);

    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: null,
    });
  }, [
    location.state,
    location.pathname,
    location.search,
    navigate,
  ]);

  return (
    <>
      <ExchangeHero onRefresh={fetchData} loading={loading} />
      <CurrencyTable onRefreshOneFiat={updateOneFiatApi} />

      <div className="sticky top-8 z-50">
        <Filter />
      </div>

      <ExchangeBox />
    </>
  );
};

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route
            path="calculator"
            element={
              <Suspense fallback={<CalculatorSkeleton />}>
                <ExchangeCalculator />
              </Suspense>
            }
          />
          {/* Fallback profesional: cualquier ruta desconocida vuelve al home */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <ToastContainer />
      <UpdateNotification />
      <PWAInstallPrompt />
      <PWAInstallButton />
    </>
  );
}
