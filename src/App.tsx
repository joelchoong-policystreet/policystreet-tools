import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/features/auth/presentation/useAuth";
import { AdminRoute } from "@/features/admin/presentation/AdminRoute";
import { Sidebar } from "@/features/layout/presentation/Sidebar";
import { LoadingFallback } from "@/shared/components/LoadingFallback";

// Lazy-loaded routes
const HomePage = React.lazy(() => import("@/features/home/presentation/HomePage"));
const LoginPage = React.lazy(() => import("@/features/auth/presentation/LoginPage"));
const AdminUsersPage = React.lazy(() => import("@/features/admin/users/presentation/AdminUsersPage"));
const AdminRolesPage = React.lazy(() => import("@/features/admin/roles/presentation/AdminRolesPage"));
const AdminAuditLogsPage = React.lazy(() => import("@/features/admin/audit-logs/presentation/AdminAuditLogsPage"));
const ProfilePage = React.lazy(() => import("@/features/profile/presentation/ProfilePage"));
const NotFoundPage = React.lazy(() => import("@/features/not-found/presentation/NotFoundPage"));
const ConsumerDataDashboardPage = React.lazy(
  () => import("@/features/dashboard/quotation-weekday/ConsumerDataDashboardPage")
);
const ExitIntentDashboardPage = React.lazy(
  () => import("@/features/dashboard/exit-intent/ExitIntentDashboardPage")
);
const VehiclePopupDashboardPage = React.lazy(
  () => import("@/features/dashboard/vehicle-popup/VehiclePopupDashboardPage")
);

const SIDEBAR_WIDTH = 110;

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppLayout() {
  const mainMarginLeft = SIDEBAR_WIDTH;

  return (
    <ProtectedRoute>
      <div className="flex">
        <Sidebar />
        <div
          className="min-h-screen min-w-0 flex-1 transition-[margin] duration-200"
          style={{ marginLeft: mainMarginLeft, width: `calc(100% - ${mainMarginLeft}px)` }}
        >
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/dashboard/consumer-data" element={<ConsumerDataDashboardPage />} />
              <Route path="/dashboard/exit-intent" element={<ExitIntentDashboardPage />} />
              <Route path="/dashboard/vehicle-popup" element={<VehiclePopupDashboardPage />} />
              <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
              <Route path="/admin/roles" element={<AdminRoute><AdminRolesPage /></AdminRoute>} />
              <Route path="/admin/audit-logs" element={<AdminRoute><AdminAuditLogsPage /></AdminRoute>} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </div>
      </div>
    </ProtectedRoute>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      /** Avoid treating every navigation as a cold fetch; improves repeat visits and tab switches. */
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      /** Full refetch on every window focus is noisy for Supabase-backed lists and hurts perceived speed. */
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginGuard />} />
            <Route path="/*" element={<AppLayout />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

function LoginGuard() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading…
      </div>
    );
  if (user) return <Navigate to="/" replace />;
  return (
    <Suspense fallback={<LoadingFallback />}>
      <LoginPage />
    </Suspense>
  );
}

export default App;
