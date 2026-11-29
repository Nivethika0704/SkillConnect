import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, ChevronRight, Sparkles, Compass, Navigation } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CHENNAI_AREAS, getRecentlyViewedWorkers } from '../utils/locations';
import AppLayout from '../components/AppLayout';
import NotificationBell from '../components/NotificationBell';
import CategoryIcon from '../components/CategoryIcon';
import WorkerCard from '../components/WorkerCard';

export default function CustomerHomePage() {
    const navigate = useNavigate();
    const { selectedLocation, updateSelectedLocation } = useAuth();
    const [categories, setCategories] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [recentWorkers, setRecentWorkers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setRecentWorkers(getRecentlyViewedWorkers());
    }, []);

    useEffect(() => {
        async function loadHome() {
            setLoading(true);
            try {
                const [catRes, workersRes] = await Promise.all([
                    api.get('/categories'),
                    api.get('/workers', {
                        params: { lat: selectedLocation.lat, lng: selectedLocation.lng, sort: 'rating' },
                    }),
                ]);
                setCategories(catRes.data.categories || []);
                setWorkers(workersRes.data.workers || []);
            } catch {
                toast.error('Failed to load home data.');
            } finally {
                setLoading(false);
            }
        }
        loadHome();
    }, [selectedLocation]);

    const handleUseDeviceGPS = () => {
        if (!navigator.geolocation) {
            toast.info('Browser geolocation is unavailable. Using sample Chennai location.');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                updateSelectedLocation({
                    area: 'My GPS Location',
                    city: 'Chennai',
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                    isSampleLocation: false,
                });
                toast.success('Updated to live browser GPS coordinates.');
            },
            () => {
                toast.info('Location permission denied. Continuing with sample Chennai coordinates.');
            }
        );
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        navigate(`/nearby?search=${encodeURIComponent(searchQuery.trim())}`);
    };

    const filteredWorkers = searchQuery.trim()
        ? workers.filter(
            (w) =>
                w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                w.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                w.profession.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (w.skills || []).some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        : workers;

    const popularWorkers = [...filteredWorkers].sort((a, b) => (b.totalReviews || 0) - (a.totalReviews || 0)).slice(0, 4);
    const topRatedWorkers = [...filteredWorkers].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0)).slice(0, 4);

    return (
        <AppLayout>
            <div className="purple-gradient text-white px-4 pt-5 pb-10 rounded-b-[2rem] shadow-purple">
                <div className="flex items-center justify-between gap-2 mb-5">
                    <div className="flex items-center gap-2 min-w-0">
                        <div className="p-2 rounded-xl bg-white/15 shrink-0">
                            <MapPin className="w-4 h-4 text-white" />
                        </div>
                        <div className="min-w-0">
                            <span className="text-[10px] uppercase tracking-wider text-white/75 block font-semibold">
                                {selectedLocation.isSampleLocation ? 'Sample Area (Chennai)' : 'Live GPS Location'}
                            </span>
                            <select
                                aria-label="Select Location"
                                value={selectedLocation.area}
                                onChange={(e) => {
                                    const found = CHENNAI_AREAS.find((a) => a.area === e.target.value);
                                    if (found) updateSelectedLocation(found);
                                }}
                                className="bg-transparent text-white font-bold text-sm focus:outline-none cursor-pointer pr-2"
                            >
                                {!selectedLocation.isSampleLocation && (
                                    <option value={selectedLocation.area} className="text-[#171638]">
                                        {selectedLocation.area}
                                    </option>
                                )}
                                {CHENNAI_AREAS.map((loc) => (
                                    <option key={loc.area} value={loc.area} className="text-[#171638]">
                                        {loc.area}, Chennai
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleUseDeviceGPS}
                            title="Use live browser GPS"
                            className="p-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                        >
                            <Navigation className="w-4 h-4" />
                        </button>
                        <NotificationBell light />
                    </div>
                </div>

                <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/15 mb-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">Your Home. Our Priority ❤️</h2>
                            <p className="text-xs sm:text-sm text-white/90 mt-1">Reliable Services, Just a Click Away!</p>
                        </div>
                        <Sparkles className="w-9 h-9 text-[#FFA726] shrink-0" />
                    </div>
                </div>

                <form onSubmit={handleSearchSubmit} className="relative">
                    <Search className="w-4 h-4 text-[#77758F] absolute left-4 top-3.5" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search for services..."
                        className="w-full pl-11 pr-24 py-3 rounded-2xl bg-white text-[#171638] text-sm font-medium placeholder-[#77758F] shadow-lg focus:outline-none"
                    />
                    <button type="submit" className="absolute right-1.5 top-1.5 px-3.5 py-2 rounded-xl purple-gradient text-white text-xs font-bold">
                        Search
                    </button>
                </form>
            </div>

            <div className="px-4 py-5 space-y-7">
                <div
                    onClick={() => navigate('/nearby')}
                    className="bg-white rounded-2xl p-4 shadow-card border border-[#EDEBFF] flex items-center justify-between gap-3 cursor-pointer hover:border-[#5125E8]/40 transition-all"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[#EDEBFF] text-[#5125E8] flex items-center justify-center shrink-0">
                            <Compass className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-[#171638]">Explore Nearby Workers on Map</h3>
                            <p className="text-xs text-[#77758F]">Filter by distance (1–10 km), availability, and Chennai coordinates</p>
                        </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#5125E8] shrink-0" />
                </div>

                <section>
                    <div className="flex items-center justify-between mb-3.5">
                        <h2 className="text-base sm:text-lg font-extrabold text-[#171638]">Service Categories</h2>
                        <button type="button" onClick={() => navigate('/nearby')} className="text-xs font-bold text-[#5125E8] hover:underline">
                            View All
                        </button>
                    </div>

                    <div className="w-full grid grid-cols-3 gap-3 sm:gap-4">
                        {categories.slice(0, 9).map((cat) => (
                            <button
                                key={cat._id || cat.name}
                                type="button"
                                onClick={() => navigate(`/nearby?category=${encodeURIComponent(cat.name)}`)}
                                className="aspect-square bg-white rounded-xl p-3 shadow-card border border-[#EDEBFF] hover:border-[#5125E8] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-center text-center gap-2.5"
                            >
                                <div className="w-12 h-12 rounded-xl bg-[#EDEBFF] text-[#5125E8] flex items-center justify-center shrink-0">
                                    <CategoryIcon name={cat.icon} className="w-6 h-6" />
                                </div>
                                <span className="text-xs sm:text-sm font-bold text-[#171638] leading-tight">{cat.name}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {searchQuery.trim() && (
                    <section>
                        <h2 className="text-base font-extrabold text-[#171638] mb-3">Search Results ({filteredWorkers.length})</h2>
                        {filteredWorkers.length === 0 ? (
                            <div className="bg-white rounded-2xl p-6 text-center text-sm text-[#77758F] border border-[#EDEBFF]">
                                No workers matched "{searchQuery}". Try another service or skill.
                            </div>
                        ) : (
                            <div className="grid sm:grid-cols-2 gap-3.5">
                                {filteredWorkers.map((w) => (
                                    <WorkerCard key={w._id} worker={w} />
                                ))}
                            </div>
                        )}
                    </section>
                )}

            <section>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171638]">Popular Workers</h2>
                    <button type="button" onClick={() => navigate('/nearby')} className="text-xs font-bold text-[#5125E8] hover:underline">
                        See Nearby
                    </button>
                </div>

                {loading ? (
                    <div className="grid sm:grid-cols-2 gap-3.5">
                        {[1, 2].map((i) => (
                            <div key={i} className="h-36 bg-white rounded-2xl animate-pulse border border-[#EDEBFF]" />
                        ))}
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 gap-3.5">
                        {popularWorkers.map((w) => (
                            <WorkerCard key={w._id} worker={w} />
                        ))}
                    </div>
                )}
            </section>

            <section>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171638]">Top-Rated Workers</h2>
                    <button type="button" onClick={() => navigate('/nearby?filter=top')} className="text-xs font-bold text-[#5125E8] hover:underline">
                        Top Rated
                    </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3.5">
                    {topRatedWorkers.map((w) => (
                        <WorkerCard key={w._id} worker={w} compact />
                    ))}
                </div>
            </section>

            <section>
                <h2 className="text-base sm:text-lg font-extrabold text-[#171638] mb-3">Recently Viewed Workers</h2>
                {recentWorkers.length === 0 ? (
                    <div className="bg-white rounded-2xl p-5 text-xs text-[#77758F] border border-[#EDEBFF]">
                        Workers whose profiles you open will appear here for quick access.
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 gap-3.5">
                        {recentWorkers.map((w) => (
                            <WorkerCard key={w._id} worker={w} compact />
                        ))}
                    </div>
                )}
            </section>
        </div>
        </AppLayout >
    );
}

