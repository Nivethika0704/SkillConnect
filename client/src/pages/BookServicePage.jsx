import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calculator, ImagePlus, Package, ShieldAlert, Sparkles, Star } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';

export default function BookServicePage() {
    const { workerId } = useParams();
    const navigate = useNavigate();
    const { user, selectedLocation } = useAuth();

    const [worker, setWorker] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [serviceCategory, setServiceCategory] = useState('');
    const [problemDescription, setProblemDescription] = useState('');
    const [preferredDate, setPreferredDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [preferredTime, setPreferredTime] = useState('10:30 AM');
    const [address, setAddress] = useState(user?.address || `${selectedLocation.area}, Chennai`);
    const [uploadedImages, setUploadedImages] = useState([]);
    const [estimate, setEstimate] = useState(null);

    useEffect(() => {
        async function loadWorker() {
            try {
                const res = await api.get(`/workers/${workerId}`);
                const w = res.data.worker;
                setWorker(w);
                setServiceCategory(w.category);
            } catch {
                toast.error('Failed to load worker details.');
            } finally {
                setLoading(false);
            }
        }
        loadWorker();
    }, [workerId]);

    useEffect(() => {
        if (!worker) return;
        const timer = setTimeout(async () => {
            try {
                const res = await api.post('/bookings/estimate', {
                    workerId: worker._id,
                    serviceCategory: serviceCategory || worker.category,
                    problemDescription,
                });
                setEstimate(res.data.estimate);
            } catch {
                // ignore
            }
        }, 250);
        return () => clearTimeout(timer);
    }, [worker, serviceCategory, problemDescription]);

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files || []).slice(0, 2);
        files.forEach((file) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUploadedImages((prev) => [...prev.slice(0, 1), reader.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            toast.info('Please sign in as a Customer to confirm your booking.');
            navigate('/auth');
            return;
        }
        if (user.role !== 'customer' && user.role !== 'admin') {
            toast.error('Please switch to a Customer account to book services.');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/bookings', {
                workerId: worker._id,
                serviceCategory,
                problemDescription,
                uploadedImages,
                preferredDate,
                preferredTime,
                address,
            });
            toast.success('Booking request submitted! Track progress in My Bookings.');
            navigate('/bookings');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Booking failed.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <AppLayout>
                <div className="p-6">
                    <div className="h-48 bg-white rounded-3xl animate-pulse" />
                </div>
            </AppLayout>
        );
    }

    if (!worker) {
        return (
            <AppLayout>
                <div className="p-6 text-center">Worker not found.</div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="purple-gradient text-white px-4 pt-5 pb-12 rounded-b-[2rem] shadow-purple">
                <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-1.5 rounded-xl mb-3">
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </button>
                <h1 className="text-xl font-extrabold">Book Service</h1>
                <p className="text-xs text-white/80">Smart cost estimate & material checklist included</p>
            </div>

            <div className="px-4 -mt-6 pb-8 space-y-4">
                <div className="bg-white rounded-2xl p-4 shadow-card border border-[#EDEBFF] flex items-center gap-3.5">
                    <img src={worker.profileImage} alt={worker.name} className="w-14 h-14 rounded-2xl object-cover border-2 border-[#EDEBFF]" />
                    <div className="flex-1 min-w-0">
                        <h2 className="font-extrabold text-[#171638] truncate">{worker.name}</h2>
                        <p className="text-xs font-semibold text-[#7048F5]">{worker.profession}</p>
                        <div className="flex items-center gap-2 text-xs text-[#77758F] mt-0.5">
                            <span className="flex items-center gap-1 font-bold text-[#171638]">
                                <Star className="w-3.5 h-3.5 fill-[#FFA726] text-[#FFA726]" />
                                {worker.averageRating}
                            </span>
                            <span>• {worker.location?.area}</span>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-4">
                        <div>
                            <label className="text-xs font-bold text-[#171638] block mb-1.5">Selected Service</label>
                            <select
                                value={serviceCategory}
                                onChange={(e) => setServiceCategory(e.target.value)}
                                className="w-full px-3.5 py-3 rounded-2xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm font-semibold focus:outline-none focus:border-[#5125E8]"
                            >
                                <option value={worker.category}>{worker.category} (Primary)</option>
                                {(worker.skills || []).map((skill) => (
                                    <option key={skill} value={worker.category}>
                                        {worker.category} — {skill}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-xs font-bold text-[#171638]">Describe Your Problem</label>
                                <button
                                    type="button"
                                    onClick={() => setProblemDescription('Water leakage in kitchen pipe.')}
                                    className="text-[11px] font-bold text-[#5125E8] hover:underline"
                                >
                                    Use example
                                </button>
                            </div>
                            <textarea
                                required
                                rows={3}
                                value={problemDescription}
                                onChange={(e) => setProblemDescription(e.target.value)}
                                placeholder="e.g., Water leakage in kitchen pipe."
                                className="w-full px-3.5 py-3 rounded-2xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-[#171638] block mb-1.5">Upload Problem Images (optional)</label>
                            <label className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-dashed border-[#7048F5] bg-[#EDEBFF]/40 text-xs font-bold text-[#5125E8] cursor-pointer">
                                <ImagePlus className="w-4 h-4" />
                                <span>Add photos of the issue (max 2)</span>
                                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                            </label>
                            {uploadedImages.length > 0 && (
                                <div className="flex gap-2 mt-2">
                                    {uploadedImages.map((src, idx) => (
                                        <img key={idx} src={src} alt={`Problem ${idx + 1}`} className="w-16 h-16 rounded-xl object-cover border border-[#EDEBFF]" />
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-bold text-[#171638] block mb-1.5">Preferred Date</label>
                                <input
                                    type="date"
                                    required
                                    value={preferredDate}
                                    onChange={(e) => setPreferredDate(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-[#171638] block mb-1.5">Preferred Time</label>
                                <select
                                    value={preferredTime}
                                    onChange={(e) => setPreferredTime(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm"
                                >
                                    {['09:00 AM', '10:30 AM', '12:00 PM', '02:30 PM', '04:30 PM', '06:30 PM'].map((slot) => (
                                        <option key={slot} value={slot}>
                                            {slot}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-[#171638] block mb-1.5">Customer Address</label>
                            <input
                                type="text"
                                required
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="House no., street, Chennai"
                                className="w-full px-3.5 py-3 rounded-2xl border border-[#EDEBFF] bg-[#F7F7FF]/60 text-sm focus:outline-none focus:border-[#5125E8]"
                            />
                        </div>
                    </div>

                    {estimate && (
                        <div className="bg-white rounded-3xl p-5 shadow-card border border-[#5125E8]/25 space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-9 h-9 rounded-xl bg-[#EDEBFF] text-[#5125E8] flex items-center justify-center">
                                        <Calculator className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-extrabold text-[#171638]">Smart Cost Estimation</h3>
                                        <p className="text-[11px] text-[#77758F]">Preliminary estimate based on service & issue</p>
                                    </div>
                                </div>
                                <span className="text-lg font-extrabold text-[#5125E8]">
                                    ₹{estimate.min}–₹{estimate.max}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 text-xs">
                                <div className="bg-[#F7F7FF] rounded-xl p-2.5">
                                    <span className="text-[#77758F] block">Approx. Labor</span>
                                    <span className="font-bold text-[#171638]">{estimate.laborEstimate}</span>
                                </div>
                                <div className="bg-[#F7F7FF] rounded-xl p-2.5">
                                    <span className="text-[#77758F] block">Possible Materials</span>
                                    <span className="font-bold text-[#171638]">{estimate.materialEstimate}</span>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs font-bold text-[#171638] flex items-center gap-1.5 mb-2">
                                    <Package className="w-4 h-4 text-[#7048F5]" />
                                    Suggested Materials (Preliminary Suggestions)
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {(estimate.suggestedMaterials || []).map((mat) => (
                                        <span key={mat} className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#EDEBFF] text-[#5125E8]">
                                            {mat}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#FFF4E5] text-[#171638] rounded-xl p-3 text-[11px] flex items-start gap-2">
                                <ShieldAlert className="w-4 h-4 text-[#FFA726] shrink-0 mt-0.5" />
                                <span>{estimate.disclaimer}</span>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-4 rounded-2xl purple-gradient text-white font-bold text-sm shadow-purple hover:opacity-95 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                        <Sparkles className="w-4 h-4" />
                        {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}

