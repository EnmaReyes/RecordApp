/**
 * Normaliza una moneda del backend (snake_case) al formato camelCase
 * que consume el frontend.
 */
export const normalizeCurrency = (item) => ({
  id: item.id,
  fiat: item.fiat,

  buyPrice: item.buyPrice ?? item.buy_price,
  sellPrice: item.sellPrice ?? item.sell_price,

  buyMin: item.buyMin ?? item.buy_min,
  buyMax: item.buyMax ?? item.buy_max,

  sellMin: item.sellMin ?? item.sell_min,
  sellMax: item.sellMax ?? item.sell_max,

  buyMethods: item.buyMethods ?? item.buy_methods ?? [],
  sellMethods: item.sellMethods ?? item.sell_methods ?? [],

  buyAdvertiser: item.buyAdvertiser ?? item.buy_advertiser,

  sellAdvertiser: item.sellAdvertiser ?? item.sell_advertiser,

  buyPosition: item.buyPosition ?? item.buy_position,

  sellPosition: item.sellPosition ?? item.sell_position,

  source: item.source,

  createdAt: item.createdAt ?? item.created_at,

  updatedAt: item.updatedAt ?? item.updated_at,
});
