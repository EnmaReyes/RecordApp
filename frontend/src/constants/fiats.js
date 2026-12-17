/**
 * Constantes compartidas de monedas.
 * Única fuente de verdad para orden, banderas y nombres visibles.
 */

// Orden de presentación de las monedas (tabla, tasas y selector)
export const FIAT_ORDER = [
  "VES",
  "COP",
  "MXN",
  "PEN",
  "CLP",
  "ARS",
  "EUR",
  "BRL",
  "UYU",
  "USD",
  "PAN",
  "ECU",
];

// Código ISO de país para banderas (orden usado por el filtro de banderas)
export const FIAT_FLAGS = {
  VES: "VE",
  COP: "CO",
  CLP: "CL",
  MXN: "MX",
  PEN: "PE",
  ARS: "AR",
  USD: "US",
  UYU: "UY",
  BRL: "BR",
  EUR: "EU",
  PAN: "PA",
  ECU: "EC",
};

// Nombre legible de cada moneda
export const FIAT_NAMES = {
  USD: "US Dollar",
  EUR: "Euro",
  CLP: "Pesos chilenos",
  COP: "Pesos colombianos",
  ARS: "Pesos argentinos",
  VES: "Bolívares venezolanos",
  MXN: "Pesos mexicanos",
  UYU: "Pesos uruguayos",
  BRL: "Reales brasileños",
  PEN: "Soles peruanos",
  PAN: "Panama USD",
  ECU: "Ecuador USD",
};
