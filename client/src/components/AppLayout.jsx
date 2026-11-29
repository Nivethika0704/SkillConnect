import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    Home,
    CalendarCheck,
    MessageSquare,
    User,
    MapPin,
    Briefcase,
    IndianRupee,
    ShieldCheck,
    Users,
    LogOut,
    Wrench,
    Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AppLayout({ children }) {
    const { user, backendMode, logout } = useAuth();
    const navigate = useNavigate();

    const role = user?.role || 'customer';

    const customerNav = [
        { to: '/home', label: 'Home', icon: Home },
        { to: '/nearby', label: 'Nearby', icon: MapPin, desktopOnly: true },
        { to: '/bookings', label: 'Bookings', icon: CalendarCheck },
        { to: '/chat', label: 'Chat', icon: MessageSquare },
        { to: '/profile', label: 'Profile', icon: User },
    ];

    const workerNav = [
        { to: '/worker/dashboard', label: 'Home', icon: Home },
        { to: '/worker/bookings', label: 'Bookings', icon: CalendarCheck },
        { to: '/worker/earnings', label: 'Earnings', icon: IndianRupee },
        { to: '/chat', label: 'Chat', icon: MessageSquare, desktopOnly: true },
        { to: '/worker/profile', label: 'Profile', icon: User },
    ];

    const adminNav = [
        { to: '/admin', label: 'Dashboard', icon: ShieldCheck },
        { to: '/admin/verifications', label: 'Verify', icon: Briefcase },
        { to: '/admin/users', label: 'Users', icon: Users },
        { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
    ];

    const navItems = role === 'worker' ? workerNav : role === 'admin' ? adminNav : customerNav;
    const mobileNavItems = navItems.filter((item) => !item.desktopOnly);

    const handleLogout = () => {
        logout();
        navigate('/auth');
    };

    return (
        <div className="min-h-screen bg-[#F7F7FF] flex flex-col md:flex-row">
            <aside className="hidden md:flex md:w-64 lg:w-72 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-[#EDEBFF] z-30">
                <div className="p-6 purple-gradient text-white">
                    <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                            <Wrench className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight">SkillConnect</h1>
                            <p className="text-[11px] text-white/80">Connecting Skills with Needs</p>
                        </div>
                    </div>

                    {user && (
                        <div className="mt-5 flex items-center gap-3 bg-white/10 rounded-2xl p-2.5">
                            <img
                                src={user.profileImage}
                                alt={user.name}
                                className="w-10 h-10 rounded-xl object-cover border border-white/30"
                            />
                            <div className="min-w-0">
                                <p className="text-sm font-bold truncate">{user.name}</p>
                                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 font-semibold">
                                    {user.role}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === '/admin'}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${isActive
                                        ? 'bg-[#EDEBFF] text-[#5125E8]'
                                        : 'text-[#77758F] hover:bg-[#F7F7FF] hover:text-[#171638]'
                                    }`
                                }
                            >
                                <Icon className="w-5 h-5" />
                                {item.label}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-[#EDEBFF] space-y-3">
                    {backendMode === 'demo' && (
                        <div className="text-[11px] bg-[#EDEBFF] text-[#5125E8] rounded-xl p-2.5 flex items-start gap-2">
                            <Info className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>
                                <strong>Demo Mode:</strong> Using in-memory Chennai sample data.
                            </span>
                        </div>
                    )}
                    {user && (
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#EF4444] bg-[#EF4444]/10 hover:bg-[#EF4444]/15 transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    )}
                </div>
            </aside>

            <div className="flex-1 md:pl-64 lg:pl-72 flex flex-col min-h-screen pb-20 md:pb-6">
                {backendMode === 'demo' && (
                    <div className="md:hidden bg-[#EDEBFF] text-[#5125E8] text-xs px-4 py-2 flex items-center justify-center gap-1.5 font-medium border-b border-[#5125E8]/10">
                        <Info className="w-3.5 h-3.5 shrink-0" />
                        <span>Demo Mode active (in-memory sample data)</span>
                    </div>
                )}
                {backendMode === 'offline' && (
                    <div className="bg-[#EF4444]/10 text-[#EF4444] text-xs px-4 py-2 text-center font-semibold">
                        Backend API unreachable. Start the Express server on port 5000.
                    </div>
                )}

                <main className="flex-1 w-full max-w-5xl mx-auto">{children}</main>
            </div>

            <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#EDEBFF] px-2 py-2 flex items-center justify-around z-40 shadow-[0_-4px_20px_rgba(23,22,56,0.06)]">
                {mobileNavItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/admin'}
                            className={({ isActive }) =>
                                `flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl text-[11px] font-semibold transition-all ${isActive ? 'text-[#5125E8] bg-[#EDEBFF]' : 'text-[#77758F]'
                                }`
                            }
                        >
                            <Icon className="w-5 h-5" />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </div>
    );
}

