import { useCurrencies } from "../../context/useCurrencies.js";

const RoleGuard = ({ children, allowedRoles }) => {
  const { auth } = useCurrencies();

  if (!auth || (allowedRoles && !allowedRoles.includes(auth.role))) {
    return null;
  }

  return children;
};

export { RoleGuard };
