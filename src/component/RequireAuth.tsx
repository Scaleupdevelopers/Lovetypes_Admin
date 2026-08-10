import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { buildPath } from "../coreFIles/config";
import { hasSession } from "../coreFIles/session";

interface RequireAuthProps {
  children: ReactNode;
}

const RequireAuth = ({ children }: RequireAuthProps) => {
  const location = useLocation();

  if (!hasSession()) {
    return <Navigate to={buildPath("login")} replace state={{ from: location }} />;
  }

  return children;
};

export default RequireAuth;
