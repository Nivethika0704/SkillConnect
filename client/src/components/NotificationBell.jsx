import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import api from '../services/api';

export default function NotificationBell({ light = false }) {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data.notifications || []);
        } catch {
            // ignore when logged out
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const unreadCount = notifications.filter((n) => !n.readStatus).length;

    const markRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, readStatus: true } : n)));
        } catch {
            // ignore
        }
    };

    const markAllRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications((prev) => prev.map((n) => ({ ...n, readStatus: true })));
        } catch {
            // ignore
        }
    };

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => {
                    setOpen(!open);
                    if (!open) fetchNotifications();
                }}
                className={`relative p-2.5 rounded-2xl transition-colors ${light
                        ? 'bg-white/20 text-white hover:bg-white/30'
                        : 'bg-[#EDEBFF] text-[#5125E8] hover:bg-[#5125E8]/15'
                    }`}
                aria-label="Notifications"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="fixed inset-0 z-50 md:absolute md:inset-auto md:right-0 md:top-12 md:w-80 bg-black/40 md:bg-transparent flex items-end md:block">
                    <div className="w-full md:w-80 bg-white rounded-t-3xl md:rounded-2xl shadow-card border border-[#EDEBFF] overflow-hidden max-h-[75vh] flex flex-col">
                        <div className="p-4 border-b border-[#EDEBFF] flex items-center justify-between">
                            <h3 className="font-bold text-[#171638] text-sm">Notifications</h3>
                            <div className="flex items-center gap-2">
                                {unreadCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={markAllRead}
                                        className="text-xs font-semibold text-[#5125E8] flex items-center gap-1 hover:underline"
                                    >
                                        <CheckCheck className="w-3.5 h-3.5" />
                                        Read all
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="p-1 text-[#77758F] hover:text-[#171638]"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-y-auto divide-y divide-[#F7F7FF]">
                            {notifications.length === 0 ? (
                                <p className="p-6 text-center text-xs text-[#77758F]">No notifications yet.</p>
                            ) : (
                                notifications.map((n) => (
                                    <div
                                        key={n._id}
                                        onClick={() => markRead(n._id)}
                                        className={`p-3.5 cursor-pointer transition-colors ${n.readStatus ? 'bg-white' : 'bg-[#EDEBFF]/50'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-[#171638]">{n.title}</span>
                                            {!n.readStatus && <span className="w-2 h-2 rounded-full bg-[#5125E8]" />}
                                        </div>
                                        <p className="text-xs text-[#77758F] mt-1">{n.message}</p>
                                        <span className="text-[10px] text-[#77758F]/80 mt-1 block">
                                            {new Date(n.createdAt).toLocaleString()}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

