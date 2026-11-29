import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarCheck, ChevronRight, HelpCircle, Info, LogOut, MapPin, Phone, Settings, Star } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';

export default function CustomerProfilePage() {
    const navigate = useNavigate();
    const { user, setUser, logout } = useAuth();

    const [activeSection, setActiveSection] = useState(null);
    const [myReviews, setMyReviews] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [supportForm, setSupportForm] = useState({ subject: '', description: '' });
    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        address: user?.address || '',
    });

    useEffect(() => {
        if (activeSection === 'reviews') api.get('/reviews/my').then((r) => setMyReviews(r.data.reviews || [])).catch(() => { });
        if (activeSection === 'notifications') api.get('/notifications').then((r) => setNotifications(r.data.notifications || [])).catch(() => { });
    }, [activeSection]);

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put('/auth/profile', profileForm);
            setUser(res.data.user);
            toast.success('Profile updated!');
            setActiveSection(null);
        } catch {
            toast.error('Failed to update profile.');
        }
    };

    const handleSupportSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/complaints', supportForm);
            toast.success('Support ticket submitted to SkillConnect Admin.');
            setSupportForm({ subject: '', description: '' });
            setActiveSection(null);
        } catch {
            toast.error('Failed to submit support request.');
        }
    };

    const menuItems = [
        { id: 'bookings', label: 'My Bookings', icon: CalendarCheck, action: () => navigate('/bookings') },
        { id: 'reviews', label: 'Reviews & Ratings', icon: Star, action: () => setActiveSection('reviews') },
        { id: 'notifications', label: 'Notifications', icon: Bell, action: () => setActiveSection('notifications') },
        { id: 'help', label: 'Help & Support', icon: HelpCircle, action: () => setActiveSection('help') },
        { id: 'about', label: 'About SkillConnect', icon: Info, action: () => setActiveSection('about') },
        { id: 'settings', label: 'Settings', icon: Settings, action: () => setActiveSection('settings') },
    ];

    return (
        <AppLayout>
            <div className="purple-gradient text-white px-4 pt-8 pb-20 rounded-b-[2.5rem] shadow-purple text-center">
                <div className="max-w-md mx-auto">
                    <img src={user?.profileImage} alt={user?.name} className="w-24 h-24 rounded-3xl object-cover mx-auto border-4 border-white/40 shadow-xl" />
                    <h1 className="text-xl font-extrabold mt-3">{user?.name}</h1>
                    <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">{user?.role}</span>
                    <p className="text-xs text-white/80 mt-2 flex items-center justify-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {user?.address}
                    </p>
                </div>
            </div>

            <div className="px-4 -mt-12 pb-8 space-y-4">
                <div className="bg-white rounded-3xl p-4 shadow-card border border-[#EDEBFF]">
                    <div className="divide-y divide-[#F7F7FF]">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={item.action}
                                    className="w-full py-3.5 px-2 flex items-center justify-between hover:bg-[#F7F7FF] rounded-2xl transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-[#EDEBFF] text-[#5125E8] flex items-center justify-center">
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <span className="text-sm font-bold text-[#171638]">{item.label}</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-[#77758F]" />
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            logout();
                            navigate('/auth');
                        }}
                        className="w-full mt-4 py-3.5 rounded-2xl bg-[#EF4444]/10 text-[#EF4444] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#EF4444]/15 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>

                {activeSection === 'reviews' && (
                    <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
                        <h2 className="text-sm font-extrabold text-[#171638]">My Reviews & Ratings</h2>
                        {myReviews.length === 0 ? (
                            <p className="text-xs text-[#77758F]">You have not submitted any reviews yet.</p>
                        ) : (
                            myReviews.map((r) => (
                                <div key={r._id} className="p-3 rounded-2xl bg-[#F7F7FF] text-xs space-y-1">
                                    <div className="flex justify-between font-bold">
                                        <span>{r.workerName} ({r.workerProfession})</span>
                                        <span className="text-[#FFA726]">★ {r.rating}.0</span>
                                    </div>
                                    <p className="text-[#77758F]">{r.comment}</p>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeSection === 'notifications' && (
                    <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
                        <h2 className="text-sm font-extrabold text-[#171638]">Notifications</h2>
                        {notifications.length === 0 ? (
                            <p className="text-xs text-[#77758F]">No notifications yet.</p>
                        ) : (
                            notifications.map((n) => (
                                <div key={n._id} className="p-3 rounded-2xl bg-[#F7F7FF] text-xs">
                                    <p className="font-bold text-[#171638]">{n.title}</p>
                                    <p className="text-[#77758F] mt-0.5">{n.message}</p>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeSection === 'help' && (
                    <form onSubmit={handleSupportSubmit} className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
                        <h2 className="text-sm font-extrabold text-[#171638]">Help & Support</h2>
                        <p className="text-xs text-[#77758F]">Need help with a booking or worker? Send a message to Admin Support.</p>
                        <input type="text" required value={supportForm.subject} onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })} placeholder="Subject" className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
                        <textarea required rows={3} value={supportForm.description} onChange={(e) => setSupportForm({ ...supportForm, description: e.target.value })} placeholder="Describe how we can assist..." className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
                        <button type="submit" className="px-5 py-2.5 rounded-xl purple-gradient text-white text-xs font-bold">Send Request</button>
                    </form>
                )}

                {activeSection === 'about' && (
                    <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-2">
                        <h2 className="text-sm font-extrabold text-[#171638]">About SkillConnect</h2>
                        <p className="text-xs text-[#77758F] leading-relaxed">
                            SkillConnect – Connecting Skills with Needs is a location-based service marketplace connecting homeowners in Chennai with verified plumbers, electricians, carpenters, AC technicians, painters, cleaners, tailors, computer repair experts, and gardeners.
                        </p>
                        <p className="text-xs font-semibold text-[#5125E8] flex items-center gap-1.5 pt-1">
                            <Phone className="w-3.5 h-3.5" /> Support Helpline: +91 44 2800 5500
                        </p>
                    </div>
                )}

                {activeSection === 'settings' && (
                    <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
                        <h2 className="text-sm font-extrabold text-[#171638]">Account Settings</h2>
                        <input type="text" required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} placeholder="Full Name" className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
                        <input type="tel" required value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="Phone Number" className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
                        <input type="text" required value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} placeholder="Address" className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
                        <button type="submit" className="px-5 py-2.5 rounded-xl purple-gradient text-white text-xs font-bold">Save Changes</button>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}

