import { describe, it, expect } from "vitest";
import {
  formatRate,
  calculateGeneralRaw,
  calculateGeneral,
  calculateCOPtoFiatRaw,
  calculateCOPtoFiat,
} from "./exchangeRates.js";

describe("formatRate", () => {
  it("formatea según la magnitud de la tasa", () => {
    expect(formatRate(0.005)).toBe("0.005");
    expect(formatRate(0.5)).toBe("0.500");
    expect(formatRate(123.456)).toBe("123.46");
  });

  it("devuelve guion para valores inválidos", () => {
    expect(formatRate(null)).toBe("-");
    expect(formatRate(undefined)).toBe("-");
    expect(formatRate("abc")).toBe("-");
  });
});

describe("calculateGeneral", () => {
  it("aplica el margen sobre la tasa base", () => {
    expect(calculateGeneralRaw(200, 100, 0.1)).toBeCloseTo(1.8);
    expect(calculateGeneral(200, 100, 0.1)).toBe("1.80");
  });

  it("devuelve null si faltan precios", () => {
    expect(calculateGeneralRaw(0, 100)).toBeNull();
    expect(calculateGeneral(200, 0)).toBeNull();
  });
});

describe("calculateCOPtoFiat", () => {
  it("suma el margen en el sentido COP → fiat", () => {
    expect(calculateCOPtoFiatRaw(400, 100, 0.1)).toBeCloseTo(4.4);
    expect(calculateCOPtoFiat(400, 100, 0.1)).toBe("4.40");
  });

  it("devuelve null si faltan precios", () => {
    expect(calculateCOPtoFiatRaw(0, 100)).toBeNull();
    expect(calculateCOPtoFiat(400, 0)).toBeNull();
  });
});
