import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";

/**
 * PWAInstallPrompt
 * -----------------
 * Muestra un aviso discreto para instalar la app como PWA cuando el navegador
 * lo soporta y la app aún no está instalada. Respeta el modo standalone para no
 * molestarte si ya se instaló.
 */
export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    () => window.matchMedia?.("(display-mode: standalone)").matches ?? false,
  );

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
      toast("¡RecordApp instalada!", {
        type: "success",
        autoClose: 3000,
        position: "bottom-center",
      });
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [isInstalled]);

  const installPWA = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      toast("Instalación aceptada", { autoClose: 3000 });
    }
    setDeferredPrompt(null);
  };

  if (isInstalled || !deferredPrompt) return null;

  return (
    <>
      <ToastContainer
        position="bottom-center"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
      />
      {/* Barra de instalación discreta, alineada al tema de la app */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 rounded-full bg-slate-900/90 px-4 py-2.5 shadow-2xl border border-slate-700 backdrop-blur-sm text-white text-sm">
        <span className="font-medium">¿Instalar RecordApp como app?</span>
        <button
          onClick={installPWA}
          className="px-3 py-1.5 rounded-md bg-primary text-dark font-semibold hover:bg-accent transition-colors text-xs"
        >
          Instalar
        </button>
        <button
          onClick={() => setDeferredPrompt(null)}
          className="text-slate-400 hover:text-white text-xs"
        >
          Quizás después
        </button>
      </div>
    </>
  );
}
