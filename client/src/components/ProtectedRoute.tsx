import { Navigate, Outlet } from "react-router-dom";
import Logo from "./Logo";
import useAuthStore from "../store/useAuth";

function AuthLoading() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-8 bg-paper">
      <Logo className="h-8" />
      <div className="relative h-px w-40 overflow-hidden bg-line">
        <div className="absolute inset-y-0 left-0 w-1/3 bg-ink [animation:veyro-slide_1.2s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return <AuthLoading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace />;
  }

  return <Outlet />;
}
