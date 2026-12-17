/**
 * Claves de sesión guardadas en localStorage.
 * Se centralizan para que login, logout y el manejo de 401 limpien lo mismo.
 */
export const AUTH_STORAGE_KEYS = [
  "jwt",
  "id",
  "role",
  "firstName",
  "lastName",
  "photo",
  "companyName",
  "email",
];

export const clearAuthStorage = () => {
  AUTH_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
};
