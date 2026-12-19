import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useIdleRedirect } from "./useIdleRedirect.jsx";

const Probe = ({ onRedirect }) => {
  const location = useLocation();
  const { isWatching } = useIdleRedirect({
    pathToWatch: "/calculator",
    redirectTo: "/",
    idleMinutes: 1,
    onRedirect,
  });

  return (
    <div>
      <span data-testid="path">{location.pathname}</span>
      <span data-testid="watching">{String(isWatching)}</span>
    </div>
  );
};

describe("useIdleRedirect", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("redirige usando replace tras el tiempo de inactividad", () => {
    const onRedirect = vi.fn();

    render(
      <MemoryRouter initialEntries={["/calculator"]}>
        <Probe onRedirect={onRedirect} />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("watching").textContent).toBe("true");

    act(() => {
      vi.advanceTimersByTime(60 * 1000);
    });

    expect(screen.getByTestId("path").textContent).toBe("/");
    expect(onRedirect).toHaveBeenCalledTimes(1);
  });

  it("reinicia el temporizador con la actividad del usuario", () => {
    const onRedirect = vi.fn();

    render(
      <MemoryRouter initialEntries={["/calculator"]}>
        <Probe onRedirect={onRedirect} />
      </MemoryRouter>,
    );

    act(() => {
      vi.advanceTimersByTime(30 * 1000);
    });

    fireEvent.mouseMove(window);

    act(() => {
      vi.advanceTimersByTime(30 * 1000);
    });

    // Aún no pasó 1 minuto completo desde la última interacción
    expect(screen.getByTestId("path").textContent).toBe("/calculator");
    expect(onRedirect).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(30 * 1000);
    });

    expect(screen.getByTestId("path").textContent).toBe("/");
    expect(onRedirect).toHaveBeenCalledTimes(1);
  });

  it("no vigila cuando la ruta no coincide", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Probe />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("watching").textContent).toBe("false");

    act(() => {
      vi.advanceTimersByTime(120 * 1000);
    });

    expect(screen.getByTestId("path").textContent).toBe("/");
  });
});
