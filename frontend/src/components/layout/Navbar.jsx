import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import Container from "./Container";

import Button from "../ui/Button";

import { useAuth } from "../../hooks/useAuth";

const links = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();

    closeMenu();

    navigate("/");
  }

  return (
    <header className="sticky top-0 z-20 bg-brand-50/95 backdrop-blur">
      <Container className="flex h-[90px] max-w-[1260px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-brand-600 text-lg font-bold text-white">
            I
          </span>
          <span>
            Idea <span className="text-brand-600">Vault</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-slate-600 hover:text-brand-700"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-slate-600">Hi, {user.name}</span>

              <Button as={Link} to="/dashboard" variant="ghost">
                Dashboard
              </Button>
              <Button as={Link} to="/students" variant="ghost">
                Students
              </Button>
              {user.role === "admin" && (
                <Button as={Link} to="/admin/users" variant="ghost">
                  Users
                </Button>
              )}

              <Button variant="outline" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button
                as={Link}
                to="/login"
                variant="outline"
                className="border-brand-100 bg-white px-6"
              >
                Log in
              </Button>

              <Button as={Link} to="/register" className="px-6">
                Sign up free
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-4 font-semibold text-slate-700 hover:bg-white md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-brand-50 md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-base text-slate-700 hover:bg-white"
              >
                {link.label}
              </a>
            ))}

            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <>
                  <p className="px-3 text-sm text-slate-600">
                    Signed in as {user.name}
                  </p>

                  <Button
                    as={Link}
                    to="/dashboard"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Dashboard
                  </Button>
                  <Button
                    as={Link}
                    to="/students"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Students
                  </Button>
                  {user.role === "admin" && (
                    <Button
                      as={Link}
                      to="/admin/users"
                      variant="outline"
                      onClick={closeMenu}
                    >
                      Users
                    </Button>
                  )}
                  <Button variant="outline" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Log in
                  </Button>

                  <Button as={Link} to="/register" onClick={closeMenu}>
                    Sign up free
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
