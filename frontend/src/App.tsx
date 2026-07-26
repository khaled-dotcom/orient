import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { api } from "./api";
import AppLayout from "./components/AppLayout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ClaimDetails from "./pages/ClaimDetails";
import Claims from "./pages/Claims";
import Customers from "./pages/Customers";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import NewClaim from "./pages/NewClaim";
import PlaceholderPage from "./pages/PlaceholderPage";
import Reports from "./pages/Reports";
import Vehicles from "./pages/Vehicles";
import type { Claim } from "./types";

// --- Protected Route Wrapper ---
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="login-shell">
        <div className="skeleton-text" style={{ width: 200 }} />
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// --- Authenticated App Shell — fetches data after login ---
function AuthenticatedApp() {
  const { token, loading: authLoading } = useAuth();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadClaims = useCallback(async () => {
    try {
      setError("");
      setLoading(true);
      const data = await api.getClaims();
      setClaims(data);
    } catch (err: any) {
      // Don't show error if it's just an auth issue — AuthContext handles that
      if (err.message === "Unauthorized") return;
      setError(err.message || "Failed to connect to the backend API.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only fetch claims once auth has finished loading AND we have a valid token
    if (!authLoading && token) {
      void loadClaims();
    } else if (!authLoading && !token) {
      setLoading(false);
    }
  }, [authLoading, token, loadClaims]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout error={error} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard claims={claims} loading={loading} />} />

        <Route path="claims">
          <Route
            index
            element={
              <Claims claims={claims} loading={loading} onRefresh={loadClaims} />
            }
          />
          <Route path="new" element={<NewClaim onCreated={loadClaims} />} />
          <Route
            path=":id"
            element={
              <ClaimDetails
                claims={claims}
                loading={loading}
                onRefresh={loadClaims}
              />
            }
          />
        </Route>

        <Route path="customers" element={<Customers />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="ai" element={<PlaceholderPage title="AI Assistant" description="The current risk engine is active inside Claims. A dedicated AI workspace arrives in v0.5." />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<PlaceholderPage title="Settings" description="Branding, users, permissions, and integrations will be configured here." />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AuthenticatedApp />
      </BrowserRouter>
    </AuthProvider>
  );
}
