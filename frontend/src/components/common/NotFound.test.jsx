import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import NotFound from "./NotFound.jsx";

const HomeProbe = () => <div>Inicio</div>;

describe("NotFound", () => {
  afterEach(() => {
    cleanup();
  });

  it("redirige al home con replace desde una ruta desconocida", () => {
    const router = createMemoryRouter(
      [
        { path: "/", element: <HomeProbe /> },
        { path: "*", element: <NotFound /> },
      ],
      { initialEntries: ["/ruta-inexistente"] },
    );

    render(<RouterProvider router={router} />);

    expect(screen.getByText("Inicio")).toBeTruthy();
    expect(router.state.location.pathname).toBe("/");
    expect(router.state.historyAction).toBe("REPLACE");
  });
});
