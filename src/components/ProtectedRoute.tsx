import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { LogoMark } from "./LogoMark";

export function ProtectedRoute({ requireOnboarded = true }: { requireOnboarded?: boolean }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LogoMark className="w-10 h-10 animate-breathe" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (requireOnboarded && profile && !profile.onboarded) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
