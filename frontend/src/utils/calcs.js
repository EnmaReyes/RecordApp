/**
 * Calcula el spread porcentual entre venta y compra.
 * Se mantiene como utilidad pura, sin dependencias de React.
 */
export function calcSpread(sell, buy) {
  if (!buy || !sell || sell === 0) return 0;
  const spread = ((buy - sell) / buy) * 100;
  return spread;
}
