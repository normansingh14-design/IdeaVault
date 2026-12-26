import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const { pathname } = useLocation();
  const isDashboard = pathname === "/dashboard";

  return (
    <div
      className={
        isDashboard
          ? "min-h-screen"
          : "flex min-h-screen flex-col bg-brand-50 text-slate-900"
      }
    >
      {!isDashboard && <Navbar />}
      <main className="flex-1">
        <Outlet />
      </main>
      {!isDashboard && <Footer />}
    </div>
  );
}
