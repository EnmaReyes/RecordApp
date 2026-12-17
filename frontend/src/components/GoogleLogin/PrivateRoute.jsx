import { Navigate, useLocation } from "react-router-dom";
import { useCurrencies } from "../../context/useCurrencies.js";

const PrivateRoute = ({ children, requiredRole }) => {
  const { auth } = useCurrencies();
  const location = useLocation();

  if (!auth)
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  if (requiredRole && auth.role !== requiredRole)
    return <Navigate to="/" replace state={{ from: location.pathname }} />;

  return children;
};

const RoleGuard = ({ children, allowedRoles }) => {
  const { auth } = useCurrencies();

  if (!auth || (allowedRoles && !allowedRoles.includes(auth.role))) {
    return null;
  }

  return children;
};

export { RoleGuard, PrivateRoute };
