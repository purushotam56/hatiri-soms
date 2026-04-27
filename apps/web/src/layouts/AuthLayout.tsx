// layouts/AuthLayout.jsx
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-amber-50 to-amber-100 text-primary">
      <nav className="w-full px-4 pt-5 pb-3">
        <div className="mx-auto flex w-full max-w-6xl items-center">
        </div>
      </nav>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 pb-8">
        <Outlet />
      </main>
    </div>
  );
}