import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Search, SlidersHorizontal, Star, MapPin, Navigation } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CHENNAI_AREAS } from '../utils/locations';
import AppLayout from '../components/AppLayout';
import WorkerCard from '../components/WorkerCard';

const createCustomMarker = (color, label) =>
    L.divIcon({
        className: 'custom-pin',
        html: `<div style="background:${color};color:#fff;width:30px;height:30px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,0.25);">${label}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
    });

const customerIcon = createCustomMarker('#21B875', 'You');
const workerIcon = createCustomMarker('#5125E8', '★');

export default function NearbyWorkersPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { selectedLocation, updateSelectedLocation } = useAuth();

    const [workers, setWorkers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);

    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [quickFilter, setQuickFilter] = useState(searchParams.get('filter') || 'all');
    const [category, setCategory] = useState(searchParams.get('category') || 'All');
    const [maxDistanceKm, setMaxDistanceKm] = useState('');
    const [minRating, setMinRating] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    useEffect(() => {
        api.get('/categories').then((res) => setCategories(res.data.categories || [])).catch(() => { });
    }, []);

    useEffect(() => {
        async function loadNearby() {
            setLoading(true);
            try {
                const params = {
                    lat: selectedLocation.lat,
                    lng: selectedLocation.lng,
                    isSample: selectedLocation.isSampleLocation ? 'true' : 'false',
                    ...(category !== 'All' && { category }),
                    ...(search.trim() && { search: search.trim() }),
                    ...(maxDistanceKm && { maxDistanceKm }),
                    ...(minRating && { minRating }),
                    ...(maxPrice && { maxPrice }),
                };

                if (quickFilter === 'available') params.availability = 'Available';
                if (quickFilter === 'top') {
                    params.minRating = params.minRating || 4.7;
                    params.sort = 'rating';
                }
                if (quickFilter === 'nearby') {
                    params.maxDistanceKm = params.maxDistanceKm || 5;
                    params.sort = 'distance';
                }

                const res = await api.get('/workers/nearby', { params });
                setWorkers(res.data.workers || []);
            } catch {
                toast.error('Unable to load nearby workers.');
            } finally {
                setLoading(false);
            }
        }
        loadNearby();
    }, [selectedLocation, category, search, quickFilter, maxDistanceKm, minRating, maxPrice]);

    return (
        <AppLayout>
            <div className="purple-gradient text-white px-4 pt-5 pb-6 rounded-b-[2rem] shadow-purple">
                <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                        <h1 className="text-xl font-extrabold">Nearby Workers</h1>
                        <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5" />
                            {selectedLocation.isSampleLocation
                                ? `Sample location: ${selectedLocation.area}, Chennai`
                                : 'Using live browser GPS coordinates'}
                        </p>
                    </div>
                    <select
                        value={selectedLocation.area}
                        onChange={(e) => {
                            const found = CHENNAI_AREAS.find((a) => a.area === e.target.value);
                            if (found) updateSelectedLocation(found);
                        }}
                        className="bg-white/20 text-white text-xs font-bold px-3 py-2 rounded-xl focus:outline-none"
                    >
                        {CHENNAI_AREAS.map((a) => (
                            <option key={a.area} value={a.area} className="text-[#171638]">
                                {a.area}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#77758F] absolute left-3.5 top-3" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search plumber, AC repair, pipe..."
                            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white text-[#171638] text-sm focus:outline-none"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowFilters(!showFilters)}
                        className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${showFilters ? 'bg-white text-[#5125E8]' : 'bg-white/20 text-white'
                            }`}
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        Filters
                    </button>
                </div>

                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                    {[
                        { id: 'all', label: 'All' },
                        { id: 'top', label: 'Top Rated' },
                        { id: 'nearby', label: 'Nearby (≤5 km)' },
                        { id: 'available', label: 'Available' },
                    ].map((btn) => (
                        <button
                            key={btn.id}
                            type="button"
                            onClick={() => setQuickFilter(btn.id)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${quickFilter === btn.id ? 'bg-white text-[#5125E8]' : 'bg-white/15 text-white'
                                }`}
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="px-4 py-4 space-y-4">
                {showFilters && (
                    <div className="bg-white rounded-2xl p-4 shadow-card border border-[#EDEBFF] grid sm:grid-cols-4 gap-3">
                        <div>
                            <label className="text-[11px] font-bold text-[#77758F] block mb-1">Category</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs font-semibold"
                            >
                                <option value="All">All Categories</option>
                                {categories.map((c) => (
                                    <option key={c._id || c.name} value={c.name}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-[11px] font-bold text-[#77758F] block mb-1">Distance</label>
                            <select
                                value={maxDistanceKm}
                                onChange={(e) => setMaxDistanceKm(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs font-semibold"
                            >
                                <option value="">Any Distance</option>
                                <option value="1">Within 1 km</option>
                                <option value="3">Within 3 km</option>
                                <option value="5">Within 5 km</option>
                                <option value="10">Within 10 km</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[11px] font-bold text-[#77758F] block mb-1">Min Rating</label>
                            <select
                                value={minRating}
                                onChange={(e) => setMinRating(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs font-semibold"
                            >
                                <option value="">Any Rating</option>
                                <option value="4.5">4.5★ & above</option>
                                <option value="4.7">4.7★ & above</option>
                                <option value="4.8">4.8★ & above</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[11px] font-bold text-[#77758F] block mb-1">Max Starting Price</label>
                            <select
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs font-semibold"
                            >
                                <option value="">Any Price</option>
                                <option value="350">Up to ₹350</option>
                                <option value="450">Up to ₹450</option>
                                <option value="600">Up to ₹600</option>
                            </select>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-3xl p-2 shadow-card border border-[#EDEBFF]">
                    <div className="h-64 sm:h-72 rounded-2xl overflow-hidden">
                        <MapContainer
                            key={`${selectedLocation.lat}-${selectedLocation.lng}`}
                            center={[selectedLocation.lat, selectedLocation.lng]}
                            zoom={12}
                            style={{ height: '100%', width: '100%' }}
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={customerIcon}>
                                <Popup>
                                    <div className="text-xs">
                                        <p className="font-bold text-[#171638]">{selectedLocation.area}</p>
                                        <p className="text-[#77758F]">
                                            {selectedLocation.isSampleLocation ? 'Sample reference location' : 'Live GPS location'}
                                        </p>
                                    </div>
                                </Popup>
                            </Marker>

                            {maxDistanceKm && (
                                <Circle
                                    center={[selectedLocation.lat, selectedLocation.lng]}
                                    radius={Number(maxDistanceKm) * 1000}
                                    pathOptions={{ color: '#5125E8', fillColor: '#EDEBFF', fillOpacity: 0.2 }}
                                />
                            )}

                            {workers.map((w) => (
                                <Marker key={w._id} position={[w.location?.lat || 13.0827, w.location?.lng || 80.2707]} icon={workerIcon}>
                                    <Popup>
                                        <div className="min-w-[170px] space-y-1.5 text-xs">
                                            <div className="flex items-center gap-2">
                                                <img src={w.profileImage} alt={w.name} className="w-9 h-9 rounded-lg object-cover" />
                                                <div>
                                                    <p className="font-bold text-[#171638]">{w.name}</p>
                                                    <p className="text-[#5125E8] font-semibold">{w.profession}</p>
                                                </div>
                                            </div>
                                            <p className="text-[#77758F]">
                                                ★ {w.averageRating} • {w.distanceKm} km • ₹{w.priceRange?.min}–₹{w.priceRange?.max}
                                            </p>
                                            <p className="text-[10px] text-[#77758F]">Sample Chennai coordinates</p>
                                            <div className="flex gap-1.5 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/workers/${w._id}`)}
                                                    className="flex-1 py-1.5 rounded-lg bg-[#EDEBFF] text-[#5125E8] font-bold"
                                                >
                                                    Profile
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/book/${w._id}`)}
                                                    className="flex-1 py-1.5 rounded-lg bg-[#5125E8] text-white font-bold"
                                                >
                                                    Book
                                                </button>
                                            </div>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                    <p className="text-[11px] text-[#77758F] px-2 pt-2 pb-1 flex items-center gap-1.5">
                        <Navigation className="w-3 h-3 text-[#5125E8]" />
                        <span>Worker pins use sample Chennai neighborhood coordinates for demonstration. Distances use the Haversine formula.</span>
                    </p>
                </div>

                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-base font-extrabold text-[#171638]">
                            {category === 'All' ? 'All Matching Workers' : `${category} Specialists`} ({workers.length})
                        </h2>
                        {category !== 'All' && (
                            <button type="button" onClick={() => setCategory('All')} className="text-xs font-bold text-[#5125E8]">
                                Clear category
                            </button>
                        )}
                    </div>

                    {loading ? (
                        <div className="grid sm:grid-cols-2 gap-3.5">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-44 bg-white rounded-2xl animate-pulse border border-[#EDEBFF]" />
                            ))}
                        </div>
                    ) : workers.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 text-center border border-[#EDEBFF]">
                            <Star className="w-8 h-8 text-[#77758F] mx-auto mb-2" />
                            <p className="text-sm font-bold text-[#171638]">No workers match these filters</p>
                            <p className="text-xs text-[#77758F] mt-1">Try expanding your distance radius or clearing filters.</p>
                        </div>
                    ) : (
                        <div className="grid sm:grid-cols-2 gap-3.5">
                            {workers.map((w) => (
                                <WorkerCard key={w._id} worker={w} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

