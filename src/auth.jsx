import { createContext, useContext, useState } from 'react';
import { api, loadSession, saveSession } from './api.js';

const AuthContext = createContext(null);

export const ROLE_LABEL = { SUPERVISOR: 'Supervisor', FORKLIFTER: 'Floor Lifter', ADMIN: 'Admin' };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession());

  async function login(username, password, role) {
    const res = await api.login({ username, password, role });
    saveSession(res);
    setUser(res);
    return res;
  }
  function logout() {
    saveSession(null);
    setUser(null);
  }
  const isSupervisor = user?.role === 'SUPERVISOR' || user?.role === 'ADMIN';

  return <AuthContext.Provider value={{ user, login, logout, isSupervisor }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
