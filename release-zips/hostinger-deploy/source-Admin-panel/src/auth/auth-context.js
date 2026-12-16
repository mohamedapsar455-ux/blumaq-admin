import { createContext, useContext } from 'react';

export const localAdminBypass = import.meta.env?.DEV && import.meta.env.VITE_LOCAL_ADMIN_AUTH_BYPASS === 'true';
export const AuthContext = createContext(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
