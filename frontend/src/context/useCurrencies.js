import { createContext, useContext } from "react";

/**
 * Contexto de divisas.
 *
 * Vive en su propio módulo para que `CurrencyProvider.jsx` solo exporte
 * componentes (Fast Refresh) y para que cualquier consumidor pueda importar
 * el hook sin arrastrar el provider.
 */
export const CurrencyContext = createContext();

export const useCurrencies = () => useContext(CurrencyContext);
