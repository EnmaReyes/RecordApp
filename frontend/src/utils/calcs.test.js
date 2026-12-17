import { describe, it, expect } from "vitest";
import { calcSpread } from "./calcs.js";

describe("calcSpread", () => {
  it("calcula el spread porcentual entre compra y venta", () => {
    expect(calcSpread(90, 100)).toBe(10);
    expect(calcSpread(80, 100)).toBe(20);
  });

  it("devuelve 0 cuando faltan datos", () => {
    expect(calcSpread(0, 100)).toBe(0);
    expect(calcSpread(90, 0)).toBe(0);
    expect(calcSpread(null, 100)).toBe(0);
  });
});
