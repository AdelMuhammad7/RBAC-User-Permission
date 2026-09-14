import { useAppSelector } from "@/hooks/hooks";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, bootstrapping } = useAppSelector(
    (state) => state.auth
  );

  // 1️⃣ لسه بنتأكد هل فيه session
  if (bootstrapping) {
    return <div>Loading...</div>;
  }

  // 2️⃣ خلصنا التأكد ومفيش session
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 3️⃣ المستخدم مسجل دخول
  return <>{children}</>;
}
