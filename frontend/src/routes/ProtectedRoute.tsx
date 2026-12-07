import { Navigate } from "react-router-dom";
import { useAppSelector } from "../store";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAppSelector((state) => state.auth.user);
  const authChecked = useAppSelector((state) => state.auth.authChecked);

  if (!authChecked) return <div role="status">Checking your session...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}


