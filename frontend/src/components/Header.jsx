import React from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import LogoLogin from "./GoogleLogin/LogoLogin.jsx";
import { useCurrencies } from "../context/useCurrencies.js";
import { scrollToSection } from "../utils/scroll.js";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth } = useCurrencies();
  const goToSection = (id) => {
    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
    } else {
      scrollToSection(id);
    }
  };

  return (
    <header className="bg-dark/45 shadow-sm w-full z-10">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 logo">
          <Link to="/" className="logo" aria-label="Ir al inicio">
            <div className="w-10 h-10 rounded-lg bg-aqua-gradient flex items-center justify-center text-dark font-bold text-lg shadow-lg shadow-cyan-500/30 spin-logo">
              {!auth ? "R" : auth?.companyName?.[0]?.toUpperCase() || "R"}
            </div>
          </Link>
          <div>
            <h1 className="text-lg font-semibold">
              {!auth ? "RECORD" : auth?.companyName?.toUpperCase() || "RECORD"}
            </h1>
            <p className="text-xs text-slate-500">Cambios de divisas</p>
          </div>
        </div>
        <nav
          className="hidden md:flex justify-end gap-4 items-center"
          aria-label="Navegación principal"
        >
          <button
            className="text-white hover:text-primary textanimate"
            onClick={() => goToSection("inicio")}
          >
            Inicio
          </button>
          <button
            className="text-white hover:text-primary textanimate"
            onClick={() => goToSection("prices")}
          >
            Precios
          </button>
          <button
            className="text-white hover:text-primary textanimate"
            onClick={() => goToSection("tasas")}
          >
            Tasas
          </button>
          <button
            className="text-white hover:text-primary textanimate"
            onClick={() => navigate("/calculator")}
          >
            Calculador
          </button>

          <LogoLogin />
        </nav>
      </div>
    </header>
  );
}
