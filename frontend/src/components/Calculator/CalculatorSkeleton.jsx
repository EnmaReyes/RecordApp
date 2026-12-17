/**
 * CalculatorSkeleton
 * Placeholder visual con la misma estructura que la calculadora.
 * Se muestra mientras `loading` es true para evitar saltos de layout
 * y pantallas en blanco.
 */
export const CalculatorSkeleton = () => {
  const bar = "rounded bg-cyan-300/10";

  return (
    <div className="w-full max-w-full sm:max-w-lg md:max-w-2xl mx-auto px-4 animate-pulse">
      {/* Título */}
      <div className="mb-4 sm:mb-6">
        <div className={`${bar} h-7 sm:h-8 md:h-9 w-56`} />
      </div>

      {/* Card */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900/80 via-blue-900/60 to-slate-900/80 backdrop-blur-xl border border-cyan-400/20 shadow-2xl text-white">
        {/* FROM */}
        <div className="p-4 md:p-8 border-b border-cyan-400/10 space-y-3">
          <div className={`${bar} h-3 w-16`} />
          <div className="flex items-center gap-3">
            <div className={`${bar} h-10 w-20 sm:w-24`} />
            <div className={`${bar} flex-1 h-10`} />
          </div>
          <div className={`${bar} h-3 w-32`} />
        </div>

        {/* SWAP & RATE */}
        <div className="px-4 sm:px-6 md:px-8 py-3 sm:py-4 flex items-center justify-between border-b border-cyan-400/10 gap-2">
          <div className={`${bar} h-9 w-9 rounded-full`} />
          <div className={`${bar} h-6 w-24`} />
          <div className={`${bar} h-9 w-9 rounded-full`} />
        </div>

        {/* TO */}
        <div className="p-4 sm:p-6 md:p-8 space-y-3">
          <div className={`${bar} h-3 w-16`} />
          <div className="flex items-center gap-3">
            <div className={`${bar} h-10 w-20 sm:w-24`} />
            <div className={`${bar} flex-1 h-10`} />
          </div>
          <div className={`${bar} h-3 w-32`} />
        </div>

        {/* Footer */}
        <div className="p-2 sm:p-3 bg-white/5 border-t border-cyan-400/10">
          <div className={`${bar} h-4 w-3/4 mx-auto`} />
        </div>
      </div>
    </div>
  );
};
