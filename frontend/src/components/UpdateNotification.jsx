import { useEffect, useState, useRef } from 'react'
import { toast } from 'react-toastify'

/**
 * UpdateNotification
 * ------------------
 * Escucha mensajes del Service Worker. Cuando hay una nueva versión
 * instalada (estado waiting), muestra un banner visible en la parte
 * superior con un botón "Actualizar ahora" que recarga la app.
 */
export default function UpdateNotification() {
  const [showUpdate, setShowUpdate] = useState(false)
  const swRegistration = useRef(null)

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    const handleMessage = (event) => {
      if (event.data && event.data.type === 'NEW_VERSION_AVAILABLE') {
        setShowUpdate(true)
        toast.warning('Nueva versión de RecordApp disponible', {
          toastId: 'update-available',
          autoClose: false,
          closeOnClick: false,
          pauseOnHover: false,
          draggable: false,
          hideProgressBar: false,
          position: 'top-center',
        })
      }
    }

    navigator.serviceWorker.addEventListener('message', handleMessage)

    // Obtener el registro del SW para poder llamar a skipWaiting
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (reg) swRegistration.current = reg
    })

    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage)
    }
  }, [])

  const updateApp = async () => {
    if (!swRegistration.current) return

    // Le pide al SW waiting que se active inmediatamente
    if (swRegistration.current.waiting) {
      swRegistration.current.waiting.postMessage({ type: 'SKIP_WAITING' })
    }

    // Recarga la página para aplicar la nueva versión
    window.location.reload()
  }

  if (!showUpdate) return null

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[70] flex items-center justify-between px-4 py-3 bg-primary text-dark shadow-lg border-b border-dark/20"
      role="alert"
      aria-live="polite"
    >
      <span className="font-semibold text-sm">
        ¡Nueva versión de RecordApp disponible!
      </span>
      <div className="flex gap-2">
        <button
          onClick={updateApp}
          className="px-3 py-1.5 rounded-md bg-dark text-white text-xs font-bold hover:bg-slate-700 transition-colors"
        >
          Actualizar ahora
        </button>
        <button
          onClick={() => {
            setShowUpdate(false)
            toast.dismiss('update-available')
          }}
          className="text-xs underline hover:text-dark"
        >
          Después
        </button>
      </div>
    </div>
  )
}
