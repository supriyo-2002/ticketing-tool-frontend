import { Suspense, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { workspaceStore } from "../services/workspaceStore";
import { prefetchRouteChunk } from "../routes/pageLoaders";

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    workspaceStore.prefetchLookups();

    const warmChunks = () => {
      prefetchRouteChunk("/dashboard");
      prefetchRouteChunk("/projects");
      prefetchRouteChunk("/tickets");
      prefetchRouteChunk("/profile");
      prefetchRouteChunk("/preferences");
      prefetchRouteChunk("/employees");
      prefetchRouteChunk("/invites");
    };

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warmChunks, { timeout: 800 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = setTimeout(warmChunks, 250);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeMobileMenu();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#080d18] text-[#f3f5fb]">
      {/* Desktop navigation */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-56 md:block">
        <Sidebar />
      </aside>

      {/* Mobile navigation bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#202943] bg-[#0c1427]/95 px-4 backdrop-blur md:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl text-white transition hover:bg-[#17223b] focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <span aria-hidden="true">☰</span>
        </button>

        <span className="text-lg font-bold tracking-tight">Relay</span>

        <div className="h-10 w-10" aria-hidden="true" />
      </header>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMobileMenu}
            className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-[2px]"
          />
          <div className="absolute inset-y-0 left-0 z-10 w-[min(18rem,86vw)] shadow-2xl">
            <Sidebar mobile onNavigate={closeMobileMenu} />
          </div>
        </div>
      )}

      {/* Page content */}
      <main className="mx-auto min-w-0 w-full px-3 py-4 sm:px-5 sm:py-6 md:ml-56 md:w-[calc(100%-14rem)] md:px-6 md:py-7 xl:px-8">
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-400">
              <div className="flex items-center gap-3">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#263650] border-t-blue-500" />
                <span>Loading page...</span>
              </div>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
