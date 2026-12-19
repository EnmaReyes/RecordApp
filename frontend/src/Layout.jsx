import { Outlet } from "react-router-dom";
import Header from "./components/Header.jsx";
import MobileNavbar from "./components/MobileNavbar.jsx";

export const Layout = () => {
  return (
    <div
      className="bg-home-gradient min-h-screen text-white"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Header → tablet y desktop */}
      <div className="sticky top-0 z-10 hidden md:block">
        <Header />
      </div>

      {/* Mobile Navbar → solo mobile */}
      <div className="block md:hidden">
        <MobileNavbar />
      </div>

      <main className="flex flex-col items-center mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
};
