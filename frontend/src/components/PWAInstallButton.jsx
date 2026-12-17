import { useEffect, useState } from 'react'

/**
 * PWAInstallButton
 * ----------------
 * Botón flotante (FAB) para instalar RecordApp como aplicación.
 * Se posiciona en la esquina inferior derecha (máxima visibilidad en móvil y desktop).
 * Solo se muestra si la app aún no está instalada y el navegador lo soporta.
 */
export default function PWAInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(
    () => window.matchMedia?.('(display-mode: standalone)').matches ?? false
  )

  useEffect(() => {
    // Ya instalada / modo standalone: no mostrar nada
    if (isInstalled) return

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    const handleAppInstalled = () => {
      setDeferredPrompt(null)
      setIsInstalled(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      )
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [isInstalled])

  const installPWA = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setIsInstalled(true)
    }
    setDeferredPrompt(null)
  }

  if (isInstalled || !deferredPrompt) return null

  return (
    <button
      onClick={installPWA}
      className="fixed bottom-6 right-6 z-[60] flex h-12 w-12 items-center justify-center rounded-full bg-primary text-dark shadow-2xl text-xl hover:bg-accent transition-all active:scale-95"
      title="Instalar RecordApp como aplicación"
      aria-label="Instalar RecordApp como aplicación"
    >
      ⬇️
    </button>
  )
}
