import { describe, it, expect } from "vitest";
import { normalizeCurrency } from "./normalizeCurrency.js";

describe("normalizeCurrency", () => {
  it("convierte snake_case del backend a camelCase", () => {
    const result = normalizeCurrency({
      id: 1,
      fiat: "COP",
      buy_price: 3900,
      sell_price: 4000,
      buy_min: 10,
      buy_max: 500,
      sell_min: 5,
      sell_max: 450,
      buy_methods: ["bank"],
      sell_methods: ["cash"],
      buy_advertiser: "Ana",
      sell_advertiser: "Luis",
      buy_position: 1,
      sell_position: 2,
      source: "binance",
      created_at: "2026-01-01",
      updated_at: "2026-01-02",
    });

    expect(result).toEqual({
      id: 1,
      fiat: "COP",
      buyPrice: 3900,
      sellPrice: 4000,
      buyMin: 10,
      buyMax: 500,
      sellMin: 5,
      sellMax: 450,
      buyMethods: ["bank"],
      sellMethods: ["cash"],
      buyAdvertiser: "Ana",
      sellAdvertiser: "Luis",
      buyPosition: 1,
      sellPosition: 2,
      source: "binance",
      createdAt: "2026-01-01",
      updatedAt: "2026-01-02",
    });
  });

  it("prioriza camelCase y usa arrays vacíos por defecto", () => {
    const result = normalizeCurrency({
      fiat: "VES",
      buyPrice: 10,
      buy_price: 99,
      sellPrice: 11,
      sell_price: 88,
    });

    expect(result.buyPrice).toBe(10);
    expect(result.sellPrice).toBe(11);
    expect(result.buyMethods).toEqual([]);
    expect(result.sellMethods).toEqual([]);
  });
});
