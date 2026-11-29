import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Wrench, Mail, Lock, User, Phone, MapPin, Briefcase, Clock, IndianRupee, ImagePlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ALL_SKILLS, CHENNAI_AREAS } from '../utils/locations';

const CATEGORY_OPTIONS = [
    'Plumbing',
    'Electrical',
    'Carpentry',
    'AC Repair',
    'Painting',
    'Cleaning',
    'Tailoring',
    'Computer Repair',
    'Gardening',
];

export default function AuthPage() {
    const navigate = useNavigate();
    const { login, register } = useAuth();
    const [mode, setMode] = useState('login');
    const [submitting, setSubmitting] = useState(false);

    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        address: 'T. Nagar, Chennai',
        profileImage: '',
        profession: 'Plumber',
        category: 'Plumbing',
        skills: ['Plumbing', 'Pipe Repair'],
        experience: '3+ years',
        description: '',
        area: 'T. Nagar',
        workingHours: '8:00 AM - 8:00 PM',
        minPrice: 400,
        maxPrice: 800,
    });

    const redirectByRole = (role) => {
        if (role === 'worker') navigate('/worker/dashboard');
        else if (role === 'admin') navigate('/admin');
        else navigate('/home');
    };

    const handleQuickDemoLogin = async (email) => {
        setSubmitting(true);
        try {
            const data = await login(email, 'Password123!');
            toast.success(`Signed in as ${data.user.name} (${data.user.role})`);
            redirectByRole(data.user.role);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Demo login failed. Ensure backend server is running.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const data = await login(loginData.email, loginData.password);
            toast.success(`Welcome back, ${data.user.name}!`);
            redirectByRole(data.user.role);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handlePhotoUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData((prev) => ({ ...prev, profileImage: reader.result }));
        };
        reader.readAsDataURL(file);
    };

    const toggleSkill = (skill) => {
        setFormData((prev) => {
            const exists = prev.skills.includes(skill);
            return {
                ...prev,
                skills: exists ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill],
            };
        });
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const selectedAreaObj = CHENNAI_AREAS.find((a) => a.area === formData.area) || CHENNAI_AREAS[0];
            const payload = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                role: mode === 'worker' ? 'worker' : 'customer',
                address: formData.address,
                profileImage: formData.profileImage || undefined,
                location: selectedAreaObj,
                ...(mode === 'worker' && {
                    profession: formData.profession,
                    category: formData.category,
                    skills: formData.skills.length > 0 ? formData.skills : [formData.category],
                    experience: formData.experience,
                    description: formData.description,
                    workingHours: formData.workingHours,
                    priceRange: {
                        min: Number(formData.minPrice) || 350,
                        max: Number(formData.maxPrice) || 750,
                    },
                }),
            };

            const data = await register(payload);
            toast.success(
                mode === 'worker'
                    ? 'Worker account created! Status: Verification Pending.'
                    : 'Account created! Welcome to SkillConnect.'
            );
            redirectByRole(data.user.role);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F7FF] flex flex-col">
            <div className="purple-gradient text-white pt-8 pb-16 px-4 rounded-b-[2.5rem] shadow-purple">
                <div className="max-w-md mx-auto text-center">
                    <div onClick={() => navigate('/')} className="inline-flex items-center gap-2.5 cursor-pointer mb-3">
                        <div className="w-10 h-10 rounded-2xl bg-white text-[#5125E8] flex items-center justify-center shadow">
                            <Wrench className="w-5 h-5" />
                        </div>
                        <span className="text-2xl font-extrabold tracking-tight">SkillConnect</span>
                    </div>
                    <p className="text-sm text-white/85">Connecting Skills with Needs • Chennai</p>
                </div>
            </div>

            <div className="max-w-lg w-full mx-auto px-4 -mt-10 pb-10">
                <div className="bg-white rounded-3xl shadow-card p-6 border border-[#EDEBFF]">
                    <div className="grid grid-cols-3 gap-1.5 bg-[#F7F7FF] p-1.5 rounded-2xl mb-6">
                        {[
                            { id: 'login', label: 'Login' },
                            { id: 'customer', label: 'Customer Sign Up' },
                            { id: 'worker', label: 'Worker Sign Up' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setMode(tab.id)}
                                className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${mode === tab.id ? 'purple-gradient text-white shadow' : 'text-[#77758F] hover:text-[#171638]'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {mode === 'login' ? (
                        <>
                            <form onSubmit={handleLoginSubmit} className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-[#171638] block mb-1.5">Email Address</label>
                                    <div className="relative">
                                        <Mail className="w-4 h-4 text-[#77758F] absolute left-3.5 top-3.5" />
                                        <input
                                            type="email"
                                            required
                                            value={loginData.email}
                                            onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                            placeholder="you@example.com"
                                            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-[#171638] block mb-1.5">Password</label>
                                    <div className="relative">
                                        <Lock className="w-4 h-4 text-[#77758F] absolute left-3.5 top-3.5" />
                                        <input
                                            type="password"
                                            required
                                            value={loginData.password}
                                            onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                            placeholder="Enter your password"
                                            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-3.5 rounded-2xl purple-gradient text-white font-bold text-sm shadow-purple hover:opacity-95 transition-opacity disabled:opacity-60"
                                >
                                    {submitting ? 'Signing In...' : 'Sign In'}
                                </button>
                            </form>

                            <div className="mt-6 pt-5 border-t border-[#EDEBFF]">
                                <p className="text-xs font-bold text-[#171638] mb-2">Quick Demo Login (Password: Password123!)</p>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        disabled={submitting}
                                        onClick={() => handleQuickDemoLogin('ananya@skillconnect.in')}
                                        className="py-2.5 px-2 rounded-xl bg-[#EDEBFF] text-[#5125E8] text-xs font-bold hover:bg-[#5125E8]/15 transition-colors"
                                    >
                                        Customer Demo
                                    </button>
                                    <button
                                        type="button"
                                        disabled={submitting}
                                        onClick={() => handleQuickDemoLogin('ravi@skillconnect.in')}
                                        className="py-2.5 px-2 rounded-xl bg-[#E8F8F0] text-[#21B875] text-xs font-bold hover:bg-[#21B875]/20 transition-colors"
                                    >
                                        Worker Demo
                                    </button>
                                    <button
                                        type="button"
                                        disabled={submitting}
                                        onClick={() => handleQuickDemoLogin('admin@skillconnect.in')}
                                        className="py-2.5 px-2 rounded-xl bg-[#171638]/10 text-[#171638] text-xs font-bold hover:bg-[#171638]/15 transition-colors"
                                    >
                                        Admin Demo
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-semibold block mb-1">Full Name</label>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-[#77758F] absolute left-3 top-3" />
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="Full name"
                                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold block mb-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="w-4 h-4 text-[#77758F] absolute left-3 top-3" />
                                        <input
                                            type="tel"
                                            required
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            placeholder="+91 98400 12345"
                                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-semibold block mb-1">Email</label>
                                    <input
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="you@example.com"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold block mb-1">Password (min 6 chars)</label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        placeholder="••••••"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                    />
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-semibold block mb-1">Chennai Area</label>
                                    <div className="relative">
                                        <MapPin className="w-4 h-4 text-[#77758F] absolute left-3 top-3" />
                                        <select
                                            value={formData.area}
                                            onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                        >
                                            {CHENNAI_AREAS.map((a) => (
                                                <option key={a.area} value={a.area}>
                                                    {a.area}, Chennai
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold block mb-1">Full Address</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        placeholder="Street, Area, Chennai"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                    />
                                </div>
                            </div>

                            {mode === 'worker' && (
                                <div className="space-y-3.5 pt-2 border-t border-[#EDEBFF]">
                                    <p className="text-xs font-bold text-[#5125E8]">Professional Details</p>

                                    <div className="grid sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-xs font-semibold block mb-1">Service Category</label>
                                            <select
                                                value={formData.category}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, category: e.target.value, profession: e.target.value })
                                                }
                                                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                            >
                                                {CATEGORY_OPTIONS.map((c) => (
                                                    <option key={c} value={c}>
                                                        {c}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold block mb-1">Profession Title</label>
                                            <div className="relative">
                                                <Briefcase className="w-4 h-4 text-[#77758F] absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.profession}
                                                    onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                                                    placeholder="e.g., Plumber"
                                                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-xs font-semibold block mb-1">Experience</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.experience}
                                                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                                placeholder="e.g., 5+ years"
                                                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold block mb-1">Working Hours</label>
                                            <div className="relative">
                                                <Clock className="w-4 h-4 text-[#77758F] absolute left-3 top-3" />
                                                <input
                                                    type="text"
                                                    value={formData.workingHours}
                                                    onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                                                    placeholder="8:00 AM - 8:00 PM"
                                                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-xs font-semibold block mb-1">Min Price (₹)</label>
                                            <div className="relative">
                                                <IndianRupee className="w-3.5 h-3.5 text-[#77758F] absolute left-3 top-3" />
                                                <input
                                                    type="number"
                                                    value={formData.minPrice}
                                                    onChange={(e) => setFormData({ ...formData, minPrice: e.target.value })}
                                                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold block mb-1">Max Price (₹)</label>
                                            <div className="relative">
                                                <IndianRupee className="w-3.5 h-3.5 text-[#77758F] absolute left-3 top-3" />
                                                <input
                                                    type="number"
                                                    value={formData.maxPrice}
                                                    onChange={(e) => setFormData({ ...formData, maxPrice: e.target.value })}
                                                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-semibold block mb-1.5">Select Multiple Skills</label>
                                        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/50">
                                            {ALL_SKILLS.map((skill) => {
                                                const active = formData.skills.includes(skill);
                                                return (
                                                    <button
                                                        key={skill}
                                                        type="button"
                                                        onClick={() => toggleSkill(skill)}
                                                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors ${active ? 'bg-[#5125E8] text-white' : 'bg-white text-[#77758F] border border-[#EDEBFF]'
                                                            }`}
                                                    >
                                                        {skill}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-semibold block mb-1">Service Description</label>
                                        <textarea
                                            rows={2}
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Describe your specialties and service quality..."
                                            className="w-full px-3.5 py-2 rounded-xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-semibold block mb-1">Profile Photo (optional)</label>
                                        <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-[#7048F5] bg-[#EDEBFF]/40 text-xs font-semibold text-[#5125E8] cursor-pointer">
                                            <ImagePlus className="w-4 h-4" />
                                            <span>{formData.profileImage ? 'Photo selected ✓' : 'Upload profile photo'}</span>
                                            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                                        </label>
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-3.5 rounded-2xl purple-gradient text-white font-bold text-sm shadow-purple hover:opacity-95 transition-opacity disabled:opacity-60 mt-2"
                            >
                                {submitting
                                    ? 'Creating Account...'
                                    : mode === 'worker'
                                        ? 'Register as Skilled Worker'
                                        : 'Create Customer Account'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

