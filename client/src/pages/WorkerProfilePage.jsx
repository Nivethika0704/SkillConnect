import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, CalendarCheck, Clock, MapPin, MessageSquare, Phone, ShieldAlert, Star } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { addRecentlyViewedWorker } from '../utils/locations';
import AppLayout from '../components/AppLayout';

export default function WorkerProfilePage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { selectedLocation, user } = useAuth();
    const [worker, setWorker] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const [wRes, rRes] = await Promise.all([
                    api.get(`/workers/${id}`, { params: { lat: selectedLocation.lat, lng: selectedLocation.lng } }),
                    api.get(`/reviews/worker/${id}`),
                ]);
                setWorker(wRes.data.worker);
                setReviews(rRes.data.reviews || []);
                addRecentlyViewedWorker(wRes.data.worker);
            } catch {
                toast.error('Worker profile not found.');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [id, selectedLocation]);

    const handleCall = () => {
        if (!worker?.phone) return;
        toast.info(`Calling ${worker.name} at ${worker.phone}`);
        window.location.href = `tel:${worker.phone}`;
    };

    const handleChat = () => {
        if (!user) {
            toast.info('Please sign in to chat with workers.');
            navigate('/auth');
            return;
        }
        navigate(`/chat?peerId=${worker.userId}`);
    };

    if (loading) {
        return (
            <AppLayout>
                <div className="p-6 space-y-4">
                    <div className="h-44 rounded-3xl bg-white animate-pulse" />
                    <div className="h-60 rounded-3xl bg-white animate-pulse" />
                </div>
            </AppLayout>
        );
    }

    if (!worker) {
        return (
            <AppLayout>
                <div className="p-8 text-center">
                    <p className="font-bold text-[#171638]">Worker profile not found.</p>
                    <button type="button" onClick={() => navigate('/nearby')} className="mt-4 px-5 py-2.5 rounded-xl purple-gradient text-white text-sm font-bold">
                        Back to Nearby Workers
                    </button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="purple-gradient text-white px-4 pt-5 pb-20 rounded-b-[2.5rem] shadow-purple">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 hover:bg-white/25 px-3 py-2 rounded-xl transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </button>
            </div>

            <div className="px-4 -mt-14 pb-8 space-y-4">
                <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF]">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <img src={worker.profileImage} alt={worker.name} className="w-24 h-24 rounded-3xl object-cover border-4 border-[#EDEBFF] shadow" />
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-extrabold text-[#171638]">{worker.name}</h1>
                                {worker.verificationStatus === 'Verified' ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EDEBFF] text-[#5125E8]">
                                        <BadgeCheck className="w-3.5 h-3.5" /> Verified
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF4E5] text-[#FFA726]">
                                        <ShieldAlert className="w-3.5 h-3.5" /> {worker.verificationStatus}
                                    </span>
                                )}
                            </div>

                            <p className="text-sm font-semibold text-[#7048F5] mt-0.5">
                                {worker.profession} • {worker.category}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[#77758F]">
                                <span className="flex items-center gap-1 font-bold text-[#171638]">
                                    <Star className="w-4 h-4 fill-[#FFA726] text-[#FFA726]" />
                                    {worker.averageRating || 'New'} ({worker.totalReviews || 0} reviews)
                                </span>
                                <span className="flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-[#5125E8]" />
                                    {worker.distanceKm} km away ({worker.location?.area}, Chennai)
                                </span>
                                <span
                                    className={`px-2.5 py-0.5 rounded-full font-bold ${worker.availability === 'Available'
                                        ? 'bg-[#E8F8F0] text-[#21B875]'
                                        : worker.availability === 'Busy'
                                            ? 'bg-[#FFF4E5] text-[#FFA726]'
                                            : 'bg-gray-100 text-[#77758F]'
                                        }`}
                                >
                                    {worker.availability === 'Available' ? 'Available Today' : worker.availability}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-[#F7F7FF] text-center">
                        <div className="bg-[#F7F7FF] rounded-2xl p-2.5">
                            <span className="text-[11px] text-[#77758F] block">Experience</span>
                            <span className="text-sm font-extrabold text-[#171638]">{worker.experience}</span>
                        </div>
                        <div className="bg-[#F7F7FF] rounded-2xl p-2.5">
                            <span className="text-[11px] text-[#77758F] block">Est. Price</span>
                            <span className="text-sm font-extrabold text-[#5125E8]">
                                ₹{worker.priceRange?.min}–₹{worker.priceRange?.max}
                            </span>
                        </div>
                        <div className="bg-[#F7F7FF] rounded-2xl p-2.5">
                            <span className="text-[11px] text-[#77758F] block">Hours</span>
                            <span className="text-[11px] font-bold text-[#171638]">{worker.workingHours}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 mt-5">
                        <button
                            type="button"
                            onClick={handleCall}
                            className="py-3 rounded-2xl bg-[#E8F8F0] text-[#21B875] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-[#21B875]/20 transition-colors"
                        >
                            <Phone className="w-4 h-4" />
                            Call
                        </button>
                        <button
                            type="button"
                            onClick={handleChat}
                            className="py-3 rounded-2xl bg-[#EDEBFF] text-[#5125E8] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-[#5125E8]/15 transition-colors"
                        >
                            <MessageSquare className="w-4 h-4" />
                            Chat
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate(`/book/${worker._id}`)}
                            className="py-3 rounded-2xl purple-gradient text-white font-bold text-xs sm:text-sm shadow-purple flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity"
                        >
                            <CalendarCheck className="w-4 h-4" />
                            Book Service
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-4">
                    <div>
                        <h2 className="text-sm font-extrabold text-[#171638] mb-1.5">About</h2>
                        <p className="text-xs sm:text-sm text-[#77758F] leading-relaxed">{worker.description}</p>
                    </div>

                    <div>
                        <h2 className="text-sm font-extrabold text-[#171638] mb-2">Skills & Services Offered</h2>
                        <div className="flex flex-wrap gap-2">
                            {(worker.skills || []).map((skill) => (
                                <span key={skill} className="px-3 py-1.5 rounded-full bg-[#EDEBFF] text-[#5125E8] text-xs font-bold">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="pt-2 border-t border-[#F7F7FF] flex flex-wrap gap-4 text-xs text-[#77758F]">
                        <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#5125E8]" />
                            {worker.phone || 'Contact on booking'}
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#5125E8]" />
                            Working hours: {worker.workingHours}
                        </span>
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF]">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-extrabold text-[#171638]">Customer Reviews ({reviews.length})</h2>
                    </div>

                    {reviews.length === 0 ? (
                        <p className="text-xs text-[#77758F]">Verified reviews submitted after completed bookings appear here.</p>
                    ) : (
                        <div className="space-y-3">
                            {reviews.map((rev) => (
                                <div key={rev._id} className="p-3.5 rounded-2xl bg-[#F7F7FF] space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-[#171638]">{rev.customerName}</span>
                                        <span className="flex items-center gap-1 text-xs font-bold text-[#FFA726]">
                                            <Star className="w-3.5 h-3.5 fill-[#FFA726]" />
                                            {rev.rating}.0
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#77758F]">{rev.comment}</p>
                                    <span className="text-[10px] text-[#77758F]/80 block">{new Date(rev.createdAt).toLocaleDateString()}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

