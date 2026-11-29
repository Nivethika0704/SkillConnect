import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { CHENNAI_AREAS } from '../utils/locations';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [workerProfile, setWorkerProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [backendMode, setBackendMode] = useState('checking');
    const [selectedLocation, setSelectedLocation] = useState(() => {
        try {
            const saved = localStorage.getItem('skillconnect_location');
            return saved ? JSON.parse(saved) : CHENNAI_AREAS[0];
        } catch {
            return CHENNAI_AREAS[0];
        }
    });

    const checkHealthAndSession = useCallback(async () => {
        try {
            const healthRes = await api.get('/health');
            setBackendMode(healthRes.data?.mode || 'demo');
        } catch {
            setBackendMode('offline');
        }

        const token = localStorage.getItem('skillconnect_token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const res = await api.get('/auth/me');
            setUser(res.data.user);
            setWorkerProfile(res.data.workerProfile || null);
        } catch {
            localStorage.removeItem('skillconnect_token');
            setUser(null);
            setWorkerProfile(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        checkHealthAndSession();
    }, [checkHealthAndSession]);

    const updateSelectedLocation = (loc) => {
        setSelectedLocation(loc);
        localStorage.setItem('skillconnect_location', JSON.stringify(loc));
    };

    const login = async (email, password) => {
        const res = await api.post('/auth/login', { email, password });
        localStorage.setItem('skillconnect_token', res.data.token);
        setUser(res.data.user);
        setWorkerProfile(res.data.workerProfile || null);
        return res.data;
    };

    const register = async (payload) => {
        const res = await api.post('/auth/register', payload);
        localStorage.setItem('skillconnect_token', res.data.token);
        setUser(res.data.user);
        setWorkerProfile(res.data.workerProfile || null);
        return res.data;
    };

    const refreshMe = async () => {
        const res = await api.get('/auth/me');
        setUser(res.data.user);
        setWorkerProfile(res.data.workerProfile || null);
        return res.data;
    };

    const logout = () => {
        localStorage.removeItem('skillconnect_token');
        setUser(null);
        setWorkerProfile(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                workerProfile,
                setWorkerProfile,
                setUser,
                loading,
                backendMode,
                selectedLocation,
                updateSelectedLocation,
                login,
                register,
                refreshMe,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

