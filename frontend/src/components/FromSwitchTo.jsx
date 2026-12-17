import React, { useState, useEffect, useRef } from "react";
import ReactCountryFlag from "react-country-flag";
import { FIAT_FLAGS, FIAT_NAMES } from "../constants/fiats.js";

const NeonModeSwitchFlag = ({ mode, setMode, baseFiat }) => {
  const [flip, setFlip] = useState(false);
  const [shake, setShake] = useState(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    // La intención es sincronizar el modo guardado solo al montar
    if (initializedRef.current) return;
    initializedRef.current = true;

    const saved = localStorage.getItem("mode");
    if (saved && saved !== mode) setMode(saved);
  }, [mode, setMode]);

  const toggle = () => {
    if (navigator.vibrate) navigator.vibrate(35);

    setShake(true);
    setTimeout(() => setShake(false), 350);

    setFlip(true);
    setTimeout(() => setFlip(false), 550);

    const newMode = mode === "desde" ? "para" : "desde";
    setMode(newMode);
    localStorage.setItem("mode", newMode);
  };

  return (
    <div className="flex flex-col items-center mt-6">
      {/* Mobile help text */}
      <div className="md:hidden text-xs text-cyan-300 animate-pulse mb-1">
        Toca para cambiar
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-label={`Cambiar modo a ${mode === "desde" ? "Para" : "Desde"} ${baseFiat.fiat}`}
        className={`relative w-[260px] h-16 rounded-full bg-[#0d1f3a] border border-[#29d3ff66]
          cursor-pointer overflow-hidden perspective duration-300
          shadow-[0_0_18px_#1bcfff66] hover:shadow-[0_0_25px_#1bcfffaa]
          flex items-center justify-center
          ${shake ? "animate-shake" : ""}
        `}
      >
        <div
          className={`absolute inset-0 flex items-center justify-center gap-4 text-lg font-semibold 
            text-white transform-style-preserve transition-transform duration-500
            ${flip ? "rotate-y-180" : ""}
        `}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden flex items-center justify-center gap-3">
            <ReactCountryFlag
              countryCode={FIAT_FLAGS[baseFiat.fiat]}
              svg
              style={{ fontSize: "2em" }}
              aria-hidden="true"
            />

            <div className="flex flex-col items-center">
              <span className="text-cyan-300 drop-shadow-[0_0_6px_#1bcfff]">
                {mode === "desde"
                  ? `DESDE ${baseFiat.fiat}`
                  : `PARA ${baseFiat.fiat}`}
              </span>
              <div className="text-xs text-gray-300">
                {FIAT_NAMES[baseFiat.fiat]}
              </div>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 rotate-y-180 backface-hidden flex items-center justify-center gap-3">
            <ReactCountryFlag
              countryCode={FIAT_FLAGS[baseFiat.fiat]}
              svg
              style={{ fontSize: "2em" }}
              aria-hidden="true"
            />

            <div className="flex flex-col items-center">
              <span className="text-cyan-300 drop-shadow-[0_0_6px_#1bcfff]">
                {mode === "desde"
                  ? `DESDE ${baseFiat.fiat}`
                  : `PARA ${baseFiat.fiat}`}
              </span>
              <div className="text-xs text-gray-300">
                {FIAT_NAMES[baseFiat.fiat]}
              </div>
            </div>
          </div>
        </div>
      </button>

      {/* Desktop tooltip */}
      <div className="hidden md:block text-xs text-cyan-200 opacity-70 mt-1">
        Click para cambiar a {mode === "desde" ? "Para" : "Desde"}
      </div>
    </div>
  );
};

export default NeonModeSwitchFlag;
