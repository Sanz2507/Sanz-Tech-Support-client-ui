import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // load from localStorage for simple persistence
    const raw = localStorage.getItem('user');
    if (raw) setUser(JSON.parse(raw));
  }, []);

  // Simple local user store in localStorage (demo only)
  const USERS_KEY = 'users_v1';

  const loadUsers = () => {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  };

  const saveUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  const login = ({ email, password }) => {
    const API_BASE = process.env.REACT_APP_API_BASE || '';
    if (API_BASE) {
      // call real API
      return fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      }).then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = data && data.message ? data.message : 'Sign in failed';
          throw new Error(msg);
        }
        const u = { email: data.email || email, name: data.name || data.email || email, role: data.role || 'user', token: data.token };
        setUser(u);
        localStorage.setItem('user', JSON.stringify(u));
        if (data.token) localStorage.setItem('token', data.token);
        return u;
      });
    }

    // local fallback
    const users = loadUsers();
    const found = users.find(u => u.email === email);
    if (!found) {
      // user not registered
      throw new Error('No account found for this email. Please register first.');
    }
    if (found.password !== password) {
      throw new Error('Incorrect password.');
    }
    const u = { email: found.email, name: found.name, role: found.role || 'user' };
    setUser(u);
    localStorage.setItem('user', JSON.stringify(u));
    return u;
  };

  const register = ({ email, password, name }) => {
    const API_BASE = process.env.REACT_APP_API_BASE || '';
    if (API_BASE) {
      // call real API
      return fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      }).then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = data && data.message ? data.message : 'Registration failed';
          throw new Error(msg);
        }
        // Do not auto-login here; return server response
        return data;
      });
    }

    // local fallback
    const users = loadUsers();
    const exists = users.find(u => u.email === email);
    if (exists) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = { email, password, name, role: 'user' };
    users.push(newUser);
    saveUsers(users);
    // Do not auto-login; component should redirect to /login after register
    return newUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}
