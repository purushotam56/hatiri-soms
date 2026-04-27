// layouts/AppLayout.jsx
import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import hatirisomsLogo from "../assets/hatirisoms-logo.svg";
import { useLanguageStore } from "../store/languageStore";
import { Button, Tooltip } from "@heroui/react";
import { useUserAuthStore } from "../store";
import { useUserAuth } from "../hooks/useUserAuth";

export default function AppLayout() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { selectedCode, selectedTitle } = useLanguageStore();
  const {user} = useUserAuthStore();
  const { logout } = useUserAuth();

  const handleLogout = async () => {
    setIsMenuOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-amber-50 to-amber-100 text-primary">
      <nav className="w-full px-4 py-3">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <img src={hatirisomsLogo} alt="Alpha Full Fill Logo" className="h-10 w-10 sm:h-11 sm:w-11" />
          {/* <p className="ml-3 text-xl font-bold tracking-wide">Alpha Full Fill</p> */}
          <div className="flex items-center gap-3">
            {/* Language indicator */}
            <Tooltip delay={0}>
              <Tooltip delay={0}>
                <Button variant="outline">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 2a14.5 14.5 0 0 0 0 20M12 2a14.5 14.5 0 0 1 0 20M2 12h20" />
                  </svg>
                  <span className="text-xs font-bold text-primary uppercase tracking-wide">
                    {selectedCode || 'EN'}
                  </span>
                </Button>
                <Tooltip.Content showArrow>
                  <p>{selectedTitle || selectedCode?.toUpperCase() || 'English'}</p>
                </Tooltip.Content>
              </Tooltip>
            </Tooltip>

            {/* Profile button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white shadow-sm transition hover:bg-primary"
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                aria-label="Open account menu"
              >
                {user?.initials}
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 z-20 mt-2 w-36 rounded-xl border border-amber-200 bg-white p-2 shadow-lg">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4">
        <Outlet />
      </main>
    </div>
  );
}