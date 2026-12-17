import { Component } from "react";

/**
 * ErrorBoundary global: evita que un error de render deje la app en blanco.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("❌ Error no controlado en la interfaz:", error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="min-h-screen flex items-center justify-center bg-home-gradient text-white px-6"
      >
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Algo salió mal</h1>
          <p className="text-sm text-white/70">
            Ocurrió un error inesperado al mostrar la aplicación. Puedes
            recargar la página para intentarlo nuevamente.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="px-4 py-2 rounded-lg bg-primary text-dark font-semibold transition button"
          >
            Recargar
          </button>
        </div>
      </div>
    );
  }
}
