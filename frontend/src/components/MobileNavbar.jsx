import { useState } from "react";
import { HiHome } from "react-icons/hi2";
import { BsCurrencyExchange } from "react-icons/bs";
import { PiCurrencyDollarSimpleFill } from "react-icons/pi";
import { IoCalculator } from "react-icons/io5";
import { useLocation, useNavigate } from "react-router-dom";
import LogoLogin from "./GoogleLogin/LogoLogin";
import { scrollToSection } from "../utils/scroll.js";

const items = [
  {
    id: "inicio",
    icon: <HiHome size={26} aria-hidden="true" />,
    label: "Inicio",
    ariaLabel: "Ir al inicio",
  },
  {
    id: "prices",
    icon: <PiCurrencyDollarSimpleFill size={26} aria-hidden="true" />,
    label: "Precios",
    ariaLabel: "Ir a precios",
  },

  {
    id: "tasas",
    icon: <BsCurrencyExchange size={26} aria-hidden="true" />,
    label: "Tasas",
    ariaLabel: "Ir a tasas",
  },
  {
    id: "calculator",
    icon: <IoCalculator size={26} aria-hidden="true" />,
    label: "Calc",
    ariaLabel: "Abrir calculadora",
  },
];

export default function MobileNavbar() {
  const [activeSectionId, setActiveSectionId] = useState("inicio");
  const navigate = useNavigate();
  const location = useLocation();

  // El índice activo se deriva de la ruta y de la última sección pulsada
  const activeIndex =
    location.pathname === "/calculator"
      ? 3
      : items.findIndex((item) => item.id === activeSectionId);

  const goToSection = (id) => {
    // La calculadora es una ruta propia: navegación directa, sin setTimeout
    if (id === "calculator") {
      navigate("/calculator");
      return;
    }

    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
    } else {
      scrollToSection(id);
    }
  };

  return (
    <nav
      className="fixed bottom-0 left-0 w-full z-50 bg-white"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Navegación principal móvil"
    >
      <div className="relative flex h-16 items-center justify-between bg-white shadow-lg border-t px-5">
        {/* Bloque izquierdo */}
        <div className="flex gap-12">
          {items.slice(0, 2).map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.ariaLabel}
              aria-current={activeIndex === index ? "page" : undefined}
              onClick={() => {
                setActiveSectionId(item.id);
                goToSection(item.id);
              }}
              className={
                "flex flex-col items-center text-xs transition-all duration-300 text-gray-500"
              }
            >
              <div className="flex flex-col items-center h-10 justify-center">
                <span
                  className={`${activeIndex === index ? "text-primary scale-125 animate-pulse" : ""} transition-transform duration-500 ease-in-out`}
                >
                  {item.icon}
                </span>
                {activeIndex === index && (
                  <span className="mt-1 font-semibold">{item.label}</span>
                )}
              </div>
            </button>
          ))}
        </div>
        {/* Logo centrado */}
        <LogoLogin />

        {/* Bloque derecho */}
        <div className="flex gap-12">
          {items.slice(2).map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.ariaLabel}
              aria-current={activeIndex === index + 2 ? "page" : undefined}
              onClick={() => {
                setActiveSectionId(item.id);
                goToSection(item.id);
              }}
              className={
                "flex flex-col items-center text-xs transition-all duration-300 text-gray-500"
              }
            >
              <div className="flex flex-col items-center h-10 justify-center">
                <span
                  className={`${activeIndex === index + 2 ? "text-primary scale-125 animate-pulse" : ""} transition-transform duration-500 ease-in-out`}
                >
                  {item.icon}
                </span>
                {activeIndex === index + 2 && (
                  <span className="mt-1 font-semibold">{item.label}</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
