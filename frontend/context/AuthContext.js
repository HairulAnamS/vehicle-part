"use client";

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { fetchAPI, isSessionExpired, clearSessionStorage } from '../lib/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const isHandlingExpiryRef = useRef(false);
  const router = useRouter();

  const handleSessionExpired = useCallback(async () => {
    if (isHandlingExpiryRef.current) return;
    isHandlingExpiryRef.current = true;

    clearSessionStorage();
    setUser(null);

    await Swal.fire({
      title: 'Sesi Berakhir',
      text: 'Sesi login Anda telah berakhir (lebih dari 1 hari). Silakan login kembali.',
      icon: 'warning',
      confirmButtonText: 'Login Ulang',
      allowOutsideClick: false,
    });

    router.push('/login');
    isHandlingExpiryRef.current = false;
  }, [router]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    const savedSidebar = localStorage.getItem('sidebarCollapsed');

    if (savedSidebar === 'true') {
      setIsSidebarCollapsed(true);
    }

    if (token && storedUser) {
      if (isSessionExpired()) {
        setLoading(false);
        handleSessionExpired();
        return;
      }
      setUser(JSON.parse(storedUser));
    }

    setLoading(false);
  }, [handleSessionExpired]);

  useEffect(() => {
    const onExpiredEvent = () => {
      if (localStorage.getItem('token')) {
        handleSessionExpired();
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && localStorage.getItem('token') && isSessionExpired()) {
        handleSessionExpired();
      }
    };

    window.addEventListener('auth:session-expired', onExpiredEvent);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onVisibilityChange);

    return () => {
      window.removeEventListener('auth:session-expired', onExpiredEvent);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onVisibilityChange);
    };
  }, [handleSessionExpired]);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebarCollapsed', String(next));
      return next;
    });
  };

  const login = async (email, password) => {
    try {
      const data = await fetchAPI('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('loginAt', String(Date.now()));
      setUser(data.user);

      const seenGuideKey = `hasSeenGuide_${data.user.id}`;
      if (!localStorage.getItem(seenGuideKey)) {
        localStorage.setItem(seenGuideKey, 'true');
        router.push('/panduan');
      } else {
        router.push('/dashboard');
      }

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const register = async (name, email, password) => {
    try {
      await fetchAPI('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    clearSessionStorage();
    setUser(null);
    router.push('/login');
  };

  const updateUser = (updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser, loading, isSidebarCollapsed, toggleSidebar }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
