import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F7F7FF]">
                <div className="w-10 h-10 border-4 border-[#EDEBFF] border-t-[#5125E8] rounded-full animate-spin" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/auth" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        if (user.role === 'worker') return <Navigate to="/worker/dashboard" replace />;
        if (user.role === 'admin') return <Navigate to="/admin" replace />;
        return <Navigate to="/home" replace />;
    }

    return children;
}

