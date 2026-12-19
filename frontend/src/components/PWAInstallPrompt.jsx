import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { HiXMark } from "react-icons/hi2";
import { IoDownloadOutline } from "react-icons/io5";

const DISMISS_KEY = "recordapp:pwa-install-dismissed";

/**
 * PWAInstallPrompt
 * ----------------
 * Tarjeta moderna para invitar a instalar RecordApp como aplicación.
 * Se muestra solo si el navegador soporta `beforeinstallprompt`, la app no
 * está instalada y el usuario no la cerró en esta sesión.
 */
export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    () => window.matchMedia?.("(display-mode: standalone)").matches ?? false,
  );
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    // Ya instalada / modo standalone: no mostrar nada
    if (isInstalled) return;

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      toast.success("¡RecordApp instalada!", { autoClose: 3000 });
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [isInstalled]);

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* almacenamiento no disponible: se oculta solo en esta vista */
    }
  };

  const installPWA = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      toast.success("Instalación iniciada", { autoClose: 3000 });
      setDeferredPrompt(null);
    } else {
      dismiss();
    }
  };

  if (isInstalled || dismissed || !deferredPrompt) return null;

  return (
    <div
      role="dialog"
      aria-label="Instalar RecordApp como aplicación"
      className="fixed inset-x-3 bottom-[calc(4.75rem_+_env(safe-area-inset-bottom))] z-[60] mx-auto max-w-md md:inset-x-auto md:bottom-6 md:right-6 md:w-[22rem] md:max-w-none"
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-4 text-white shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-5">
        {/* Detalles decorativos */}
        <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-primary/25 blur-3xl" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

        <div className="relative">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-800 ring-1 ring-white/10">
              <img
                src="/icons/icon-192x192.png"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-white sm:text-base">
                  Instala RecordApp
                </h3>
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Cerrar aviso de instalación"
                  className="-mr-1 -mt-1 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <HiXMark size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">
                Accede más rápido desde tu pantalla de inicio y consúltala sin
                conexión.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 md:flex-row md:items-center">
            <button
              type="button"
              onClick={installPWA}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-dark shadow-lg shadow-primary/20 transition-all hover:bg-accent active:scale-[0.98] md:flex-1"
            >
              <IoDownloadOutline size={18} aria-hidden="true" />
              Instalar aplicación
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="w-full rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white md:w-auto"
            >
              Ahora no
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
