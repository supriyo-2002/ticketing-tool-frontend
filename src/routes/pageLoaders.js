export const pageLoaders = {
  "/": () => import("../pages/LandingPage.jsx"),
  "/login": () => import("../pages/loginPage.jsx"),
  "/register": () => import("../pages/registerPage.jsx"),
  "/accept-invite": () => import("../pages/acceptInvitePage.jsx"),
  "/forgot-password": () => import("../pages/forgotPasswordPage.jsx"),
  "/reset-password": () => import("../pages/resetPasswordPage.jsx"),
  "/thank-you": () => import("../pages/thankYouPage.jsx"),
  "/dashboard": () => import("../pages/dashboardPage.jsx"),
  "/projects": () => import("../pages/projectsPage.jsx"),
  "/tickets": () => import("../pages/ticketsPage.jsx"),
  "/invites": () => import("../pages/invitesPage.jsx"),
  "/employees": () => import("../pages/EmployeesPage.jsx"),
  "/profile": () => import("../pages/profilePage.jsx"),
  "/preferences": () => import("../pages/preferencesPage.jsx"),
};

const prefetchedRoutes = new Set();

export function prefetchRouteChunk(path) {
  const loader = pageLoaders[path];
  if (!loader || prefetchedRoutes.has(path)) return;
  prefetchedRoutes.add(path);
  loader().catch(() => {
    prefetchedRoutes.delete(path);
  });
}
