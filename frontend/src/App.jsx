import { Routes, Route } from "react-router-dom";
import { Layout } from "./Layout.jsx";
import ExchangeHero from "./components/ExchangeHero";
import CurrencyTable from "./components/CurrencyTable";
import ExchangeBox from "./components/ExchangeBox";
import Filter from "./components/Filter";
import { ToastContainer } from "react-toastify";
import { useCurrencies } from "./context/useCurrencies";
import { ExchangeCalculator } from "./components/Calculator/ExchangeCalculator";
import NotFound from "./components/common/NotFound";

const Home = () => {
  const { fetchData, loading, updateOneFiatApi } = useCurrencies();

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
          <Route path="calculator" element={<ExchangeCalculator />} />
          {/* Fallback profesional: cualquier ruta desconocida vuelve al home */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <ToastContainer />
    </>
  );
}
