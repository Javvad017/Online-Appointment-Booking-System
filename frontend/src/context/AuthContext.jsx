// src/context/AuthContext.jsx — Global authentication state

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/auth.service';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('user');
        return stored ? JSON.parse(stored) : null;
    });
    const [loading, setLoading] = useState(true);

    // Verify session on mount
    useEffect(() => {
        const verify = async () => {
            const token = localStorage.getItem('accessToken');
            if (!token) { setLoading(false); return; }
            try {
                const { data } = await authService.getProfile();
                setUser(data.data);
                localStorage.setItem('user', JSON.stringify(data.data));
            } catch {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        verify();
    }, []);

    const login = useCallback(async (credentials) => {
        const { data } = await authService.login(credentials);
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        toast.success('Logged in successfully!');
        return data;
    }, []);

    const register = useCallback(async (formData) => {
        const { data } = await authService.register(formData);
        toast.success(data.message);
        return data;
    }, []);

    const logout = useCallback(async () => {
        try { await authService.logout(); } catch { }
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        setUser(null);
        toast.success('Logged out');
    }, []);

    const updateUser = useCallback((updated) => {
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
    }, []);

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout, updateUser, isAdmin: user?.role === 'admin' }}
        >
            {children}
        </AuthContext.Provider>
    );
};
