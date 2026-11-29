import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Star, MapPin, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function WelcomePage() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleGetStarted = () => {
        if (user) {
            if (user.role === 'worker') navigate('/worker/dashboard');
            else if (user.role === 'admin') navigate('/admin');
            else navigate('/home');
        } else {
            navigate('/auth');
        }
    };

    return (
        <div className="min-h-screen purple-gradient text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute bottom-24 -left-24 w-64 h-64 rounded-full bg-[#7048F5]/50 blur-2xl pointer-events-none" />

            <div className="w-full max-w-5xl mx-auto px-6 pt-10 pb-8 flex-1 flex flex-col justify-between relative z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-white text-[#5125E8] flex items-center justify-center shadow-lg">
                            <Wrench className="w-6 h-6" />
                        </div>
                        <div>
                            <span className="text-xl font-extrabold tracking-tight block leading-none">SkillConnect</span>
                            <span className="text-xs text-white/80 font-medium">Connecting Skills with Needs</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate('/auth')}
                        className="text-xs font-semibold bg-white/15 hover:bg-white/25 px-4 py-2 rounded-full transition-colors"
                    >
                        {user ? 'Dashboard' : 'Sign In'}
                    </button>
                </div>

                <div className="grid md:grid-cols-2 gap-10 items-center my-8">
                    <div className="text-center md:text-left">
                        <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur px-3.5 py-1.5 rounded-full text-xs font-semibold mb-5">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Trusted Home Services Across Chennai</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
                            Find Trusted Skilled Workers Near You
                        </h1>

                        <p className="mt-4 text-base sm:text-lg text-white/85 max-w-md mx-auto md:mx-0">
                            Book services easily, anytime, anywhere! Compare verified technicians, smart price estimates, and real-time progress.
                        </p>

                        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 justify-center md:justify-start">
                            <button
                                type="button"
                                onClick={handleGetStarted}
                                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white text-[#5125E8] font-bold text-base shadow-xl hover:bg-[#EDEBFF] transition-all flex items-center justify-center gap-2.5"
                            >
                                <span>{user ? 'Go to Dashboard' : 'Get Started'}</span>
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="mt-8 flex items-center justify-center md:justify-start gap-6 text-xs text-white/85 font-medium">
                            <span className="flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-[#21B875]" />
                                Verified Pros
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Star className="w-4 h-4 text-[#FFA726] fill-[#FFA726]" />
                                4.8+ Avg Rating
                            </span>
                            <span>Transparent ₹ Estimates</span>
                        </div>
                    </div>

                    <div className="flex justify-center">
                        <div className="w-full max-w-sm bg-white/15 backdrop-blur-md rounded-[2rem] p-6 border border-white/20 shadow-2xl">
                            <svg viewBox="0 0 320 260" className="w-full h-auto" aria-label="SkillConnect Home Services Illustration">
                                <circle cx="160" cy="130" r="105" fill="#EDEBFF" fillOpacity="0.18" />
                                <ellipse cx="160" cy="225" rx="118" ry="16" fill="#171638" fillOpacity="0.22" />
                                <rect x="78" y="112" width="164" height="108" rx="14" fill="#FFFFFF" />
                                <path d="M58 122 L160 44 L262 122 Z" fill="#EDEBFF" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" />
                                <rect x="200" y="58" width="22" height="36" rx="4" fill="#7048F5" />
                                <rect x="138" y="152" width="44" height="68" rx="8" fill="#5125E8" />
                                <circle cx="173" cy="186" r="3.5" fill="#FFA726" />
                                <rect x="94" y="140" width="30" height="30" rx="6" fill="#EDEBFF" />
                                <line x1="109" y1="140" x2="109" y2="170" stroke="#7048F5" strokeWidth="2" />
                                <line x1="94" y1="155" x2="124" y2="155" stroke="#7048F5" strokeWidth="2" />
                                <rect x="196" y="140" width="30" height="30" rx="6" fill="#EDEBFF" />
                                <line x1="211" y1="140" x2="211" y2="170" stroke="#7048F5" strokeWidth="2" />
                                <line x1="196" y1="155" x2="226" y2="155" stroke="#7048F5" strokeWidth="2" />
                                <g transform="translate(26, 72)">
                                    <rect width="54" height="54" rx="16" fill="#21B875" />
                                    <path d="M18 28 L25 35 L38 20" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                </g>
                                <g transform="translate(242, 76)">
                                    <rect width="52" height="52" rx="16" fill="#FFA726" />
                                    <path d="M26 14 L20 28 H27 L24 38 L34 23 H27 Z" fill="#FFFFFF" />
                                </g>
                            </svg>
                            <div className="mt-4 bg-white text-[#171638] rounded-2xl p-3.5 flex items-center justify-between shadow">
                                <div>
                                    <p className="text-xs font-bold">Plumbing • Electrical • AC • Cleaning</p>
                                    <p className="text-[11px] text-[#77758F]">9+ service categories ready to book</p>
                                </div>
                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#EDEBFF] text-[#5125E8]">₹250+</span>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-center text-xs text-white/70">SkillConnect • Mobile-First Service Marketplace</p>
            </div>
        </div>
    );
}

