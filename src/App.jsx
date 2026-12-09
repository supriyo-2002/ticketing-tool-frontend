import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import { pageLoaders } from "./routes/pageLoaders.js";

const LandingPage = lazy(pageLoaders["/"]);
const Login = lazy(pageLoaders["/login"]);
const Register = lazy(pageLoaders["/register"]);
const AcceptInvite = lazy(pageLoaders["/accept-invite"]);
const ForgotPasswordPage = lazy(pageLoaders["/forgot-password"]);
const ResetPasswordPage = lazy(pageLoaders["/reset-password"]);
const ThankYouPage = lazy(pageLoaders["/thank-you"]);
const Dashboard = lazy(pageLoaders["/dashboard"]);
const Projects = lazy(pageLoaders["/projects"]);
const Tickets = lazy(pageLoaders["/tickets"]);
const InvitesPage = lazy(pageLoaders["/invites"]);
const EmployeesPage = lazy(pageLoaders["/employees"]);
const ProfilePage = lazy(pageLoaders["/profile"]);
const Preferences = lazy(pageLoaders["/preferences"]);

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center bg-[#080d18] text-slate-400">
      <div className="flex items-center gap-3 text-sm">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#263650] border-t-blue-500" />
        <span>Loading...</span>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/accept-invite" element={<AcceptInvite />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Thank You must be PUBLIC */}
          <Route path="/thank-you" element={<ThankYouPage />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/tickets" element={<Tickets />} />
              <Route path="/invites" element={<InvitesPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/preferences" element={<Preferences />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
