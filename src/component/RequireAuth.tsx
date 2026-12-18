import { useSyncExternalStore, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { buildPath } from "../coreFIles/config";
import { getSession, subscribeSession } from "../coreFIles/session";

interface RequireAuthProps {
  children: ReactNode;
}

const RequireAuth = ({ children }: RequireAuthProps) => {
  const location = useLocation();

  const session = useSyncExternalStore(subscribeSession, getSession);
  if (!session) {
    return <Navigate to={buildPath("login")} replace state={{ from: location }} />;
  }

  return children;
};

export default RequireAuth;
