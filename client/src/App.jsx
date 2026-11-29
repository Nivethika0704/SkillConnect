import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import WelcomePage from './pages/WelcomePage';
import AuthPage from './pages/AuthPage';
import CustomerHomePage from './pages/CustomerHomePage';
import NearbyWorkersPage from './pages/NearbyWorkersPage';
import WorkerProfilePage from './pages/WorkerProfilePage';
import BookServicePage from './pages/BookServicePage';
import MyBookingsPage from './pages/MyBookingsPage';
import ChatPage from './pages/ChatPage';
import CustomerProfilePage from './pages/CustomerProfilePage';
import WorkerDashboardPage from './pages/WorkerDashboardPage';
import WorkerProfileManagePage from './pages/WorkerProfileManagePage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<WelcomePage />} />
                    <Route path="/auth" element={<AuthPage />} />
                    <Route path="/home" element={<CustomerHomePage />} />
                    <Route path="/nearby" element={<NearbyWorkersPage />} />
                    <Route path="/workers/:id" element={<WorkerProfilePage />} />
                    <Route
                        path="/book/:workerId"
                        element={
                            <ProtectedRoute roles={['customer', 'admin']}>
                                <BookServicePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/bookings"
                        element={
                            <ProtectedRoute roles={['customer', 'admin']}>
                                <MyBookingsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/chat"
                        element={
                            <ProtectedRoute roles={['customer', 'worker', 'admin']}>
                                <ChatPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute roles={['customer', 'admin']}>
                                <CustomerProfilePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/worker/dashboard"
                        element={
                            <ProtectedRoute roles={['worker']}>
                                <WorkerDashboardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/worker/bookings"
                        element={
                            <ProtectedRoute roles={['worker']}>
                                <WorkerDashboardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/worker/earnings"
                        element={
                            <ProtectedRoute roles={['worker']}>
                                <WorkerDashboardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/worker/profile"
                        element={
                            <ProtectedRoute roles={['worker']}>
                                <WorkerProfileManagePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminDashboardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/*"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminDashboardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        </AuthProvider>
    );
}

