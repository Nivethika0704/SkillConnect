import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, BadgeCheck, ShieldAlert } from 'lucide-react';

export default function WorkerCard({ worker, compact = false }) {
    const navigate = useNavigate();

    const availabilityColors = {
        Available: 'bg-[#E8F8F0] text-[#21B875]',
        Busy: 'bg-[#FFF4E5] text-[#FFA726]',
        Offline: 'bg-gray-100 text-[#77758F]',
    };

    return (
        <div
            onClick={() => navigate(`/workers/${worker._id}`)}
            className="bg-white rounded-2xl p-4 shadow-card border border-[#EDEBFF] hover:border-[#7048F5]/40 transition-all cursor-pointer group"
        >
            <div className="flex items-start gap-3.5">
                <div className="relative shrink-0">
                    <img
                        src={worker.profileImage}
                        alt={worker.name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-[#EDEBFF]"
                    />
                    <span
                        className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${worker.availability === 'Available'
                            ? 'bg-[#21B875]'
                            : worker.availability === 'Busy'
                                ? 'bg-[#FFA726]'
                                : 'bg-gray-400'
                            }`}
                    />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <h3 className="font-bold text-[#171638] truncate group-hover:text-[#5125E8] transition-colors">
                                {worker.name}
                            </h3>
                            {worker.verificationStatus === 'Verified' ? (
                                <span title="Verified by Admin" className="shrink-0">
                                    <BadgeCheck className="w-4 h-4 text-[#5125E8]" />
                                </span>
                            ) : (
                                <span title={worker.verificationStatus} className="shrink-0">
                                    <ShieldAlert className="w-4 h-4 text-[#FFA726]" />
                                </span>
                            )}
                        </div>
                        <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${availabilityColors[worker.availability] || availabilityColors.Offline
                                }`}
                        >
                            {worker.availability}
                        </span>
                    </div>

                    <p className="text-xs font-medium text-[#7048F5] mt-0.5">
                        {worker.profession} • {worker.experience}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-[#77758F]">
                        <span className="flex items-center gap-1 font-semibold text-[#171638]">
                            <Star className="w-3.5 h-3.5 fill-[#FFA726] text-[#FFA726]" />
                            {worker.averageRating || 'New'}
                            <span className="text-[#77758F] font-normal">({worker.totalReviews || 0})</span>
                        </span>
                        <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#5125E8]" />
                            {worker.distanceKm !== undefined ? `${worker.distanceKm} km` : worker.location?.area}
                        </span>
                        {!compact && worker.location?.area && (
                            <span className="truncate">{worker.location.area}</span>
                        )}
                    </div>
                </div>
            </div>

            {!compact && worker.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                    {worker.skills.slice(0, 3).map((skill) => (
                        <span
                            key={skill}
                            className="text-[11px] font-medium bg-[#EDEBFF] text-[#5125E8] px-2.5 py-0.5 rounded-full"
                        >
                            {skill}
                        </span>
                    ))}
                    {worker.skills.length > 3 && (
                        <span className="text-[11px] text-[#77758F] px-1.5 py-0.5">+{worker.skills.length - 3} more</span>
                    )}
                </div>
            )}

            <div className="flex items-center justify-between gap-2 mt-3.5 pt-3 border-t border-[#F7F7FF]">
                <div>
                    <span className="text-[11px] text-[#77758F] block">Est. Service Charge</span>
                    <span className="text-sm font-bold text-[#171638]">
                        ₹{worker.priceRange?.min || 350}–₹{worker.priceRange?.max || 750}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    {!compact && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/workers/${worker._id}`);
                            }}
                            className="px-3 py-2 rounded-xl text-xs font-semibold text-[#5125E8] bg-[#EDEBFF] hover:bg-[#5125E8]/15 transition-colors"
                        >
                            Profile
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/book/${worker._id}`);
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-white purple-gradient shadow-purple hover:opacity-95 transition-opacity"
                    >
                        Book Now
                    </button>
                </div>
            </div>
        </div>
    );
}

