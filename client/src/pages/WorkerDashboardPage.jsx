import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BadgeCheck, CalendarCheck, Check, Clock, IndianRupee, MessageSquare, Phone, Settings, ShieldAlert, TrendingUp, X } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';
import NotificationBell from '../components/NotificationBell';

const NEXT_STATUS_ACTION = {
  Pending: { label: 'Accept Booking', next: 'Booking Confirmed' },
  Accepted: { label: 'Mark On The Way', next: 'Worker On The Way' },
  'Booking Confirmed': { label: 'Mark On The Way', next: 'Worker On The Way' },
  'Worker On The Way': { label: 'Start Service', next: 'Service In Progress' },
  'Service In Progress': { label: 'Mark Completed', next: 'Completed' },
};

export default function WorkerDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, workerProfile, setWorkerProfile } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomerModal, setSelectedCustomerModal] = useState(null);
  const [quoteInputs, setQuoteInputs] = useState({});

  const isEarningsView = location.pathname === '/worker/earnings';
  const isBookingsView = location.pathname === '/worker/bookings';

  const loadWorkerBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/worker');
      setBookings(res.data.bookings || []);
    } catch {
      toast.error('Failed to load worker bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkerBookings();
  }, []);

  const handleAvailabilityChange = async (newAvailability) => {
    try {
      const res = await api.put('/workers/availability', { availability: newAvailability });
      setWorkerProfile(res.data.workerProfile);
      toast.success(`Status updated to ${newAvailability}`);
    } catch {
      toast.error('Failed to update availability.');
    }
  };

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      const finalQuotation = quoteInputs[bookingId];
      await api.put(`/bookings/${bookingId}/status`, {
        status,
        ...(finalQuotation ? { finalQuotation: Number(finalQuotation) } : {}),
      });
      toast.success(`Booking updated to: ${status}`);
      loadWorkerBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed.');
    }
  };

  const totalBookings = bookings.length;
  const completedBookings = bookings.filter((b) => b.status === 'Completed');
  const pendingBookings = bookings.filter((b) => b.status === 'Pending');
  const activeBookings = bookings.filter((b) => !['Completed', 'Rejected', 'Cancelled'].includes(b.status));

  const getBookingRevenue = (b) => {
    if (b.finalQuotation) return Number(b.finalQuotation);
    if (b.estimatedCost) return Math.round((b.estimatedCost.min + b.estimatedCost.max) / 2);
    return 0;
  };

  const totalEarnings = completedBookings.reduce((sum, b) => sum + getBookingRevenue(b), 0);
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000);
  const weeklyEarnings = completedBookings
    .filter((b) => new Date(b.createdAt) >= sevenDaysAgo)
    .reduce((sum, b) => sum + getBookingRevenue(b), 0);

  const dailyChart = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() - (6 - i) * 86400000);
    const iso = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const amount = completedBookings
      .filter((b) => b.preferredDate === iso || b.createdAt?.startsWith(iso))
      .reduce((sum, b) => sum + getBookingRevenue(b), 0);
    return { dayLabel, amount };
  });
  const maxDayAmount = Math.max(...dailyChart.map((d) => d.amount), 500);
  const availability = workerProfile?.availability || 'Available';

  return (
    <AppLayout>
      <div className="purple-gradient text-white px-4 pt-5 pb-12 rounded-b-[2.5rem] shadow-purple">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={workerProfile?.profileImage || user?.profileImage} alt={user?.name} className="w-14 h-14 rounded-2xl object-cover border-2 border-white/40 shadow" />
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-extrabold">{user?.name}</h1>
                {workerProfile?.verificationStatus === 'Verified' ? (
                  <BadgeCheck className="w-4 h-4 text-[#21B875]" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-[#FFA726]" />
                )}
              </div>
              <p className="text-xs text-white/85">
                {workerProfile?.profession || 'Skilled Worker'} • {workerProfile?.verificationStatus}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell light />
            <button type="button" onClick={() => navigate('/worker/profile')} className="p-2.5 rounded-2xl bg-white/20 hover:bg-white/30" aria-label="Worker Settings">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 bg-white/15 backdrop-blur rounded-2xl p-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold pl-2">Availability Status:</span>
          <div className="flex gap-1">
            {['Available', 'Busy', 'Offline'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleAvailabilityChange(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  availability === st ? 'bg-white text-[#5125E8]' : 'text-white/85 hover:bg-white/10'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 -mt-6 pb-8 space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-3.5 shadow-card border border-[#EDEBFF] text-center">
            <span className="text-[11px] font-semibold text-[#77758F] block">Total Bookings</span>
            <span className="text-xl font-extrabold text-[#171638]">{totalBookings}</span>
          </div>
          <div className="bg-white rounded-2xl p-3.5 shadow-card border border-[#EDEBFF] text-center">
            <span className="text-[11px] font-semibold text-[#77758F] block">Completed</span>
            <span className="text-xl font-extrabold text-[#21B875]">{completedBookings.length}</span>
          </div>
          <div className="bg-white rounded-2xl p-3.5 shadow-card border border-[#EDEBFF] text-center">
            <span className="text-[11px] font-semibold text-[#77758F] block">Pending</span>
            <span className="text-xl font-extrabold text-[#FFA726]">{pendingBookings.length}</span>
          </div>
        </div>

        {!isBookingsView && (
          <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-[#171638] flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#5125E8]" />
                  Earnings Overview
                </h2>
                <p className="text-[11px] text-[#77758F]">Computed from completed bookings</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#E8F8F0] text-[#21B875]">Total: ₹{totalEarnings}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#F7F7FF] rounded-2xl p-3">
                <span className="text-[11px] text-[#77758F] block">Weekly Earnings (7d)</span>
                <span className="text-lg font-extrabold text-[#5125E8] flex items-center gap-0.5">
                  <IndianRupee className="w-4 h-4" />
                  {weeklyEarnings}
                </span>
              </div>
              <div className="bg-[#F7F7FF] rounded-2xl p-3">
                <span className="text-[11px] text-[#77758F] block">All-Time Completed</span>
                <span className="text-lg font-extrabold text-[#171638] flex items-center gap-0.5">
                  <IndianRupee className="w-4 h-4" />
                  {totalEarnings}
                </span>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold text-[#77758F] mb-2">Daily Earnings (Last 7 Days)</p>
              <div className="grid grid-cols-7 gap-2 items-end h-28 pt-4">
                {dailyChart.map((bar, idx) => {
                  const heightPct = Math.max(Math.round((bar.amount / maxDayAmount) * 100), 8);
                  return (
                    <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                      <span className="text-[9px] font-bold text-[#171638]">{bar.amount > 0 ? `₹${bar.amount}` : ''}</span>
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[28px] rounded-t-lg transition-all ${bar.amount > 0 ? 'purple-gradient' : 'bg-[#EDEBFF]'}`}
                      />
                      <span className="text-[10px] font-semibold text-[#77758F]">{bar.dayLabel}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {!isEarningsView && (
          <section className="space-y-3">
            <h2 className="text-base font-extrabold text-[#171638]">
              {isBookingsView ? `All Service Requests (${bookings.length})` : `Upcoming & Active Bookings (${activeBookings.length})`}
            </h2>

            {loading ? (
              <div className="h-40 bg-white rounded-3xl animate-pulse" />
            ) : (isBookingsView ? bookings : activeBookings).length === 0 ? (
              <div className="bg-white rounded-3xl p-6 text-center text-xs text-[#77758F] border border-[#EDEBFF]">No active bookings right now.</div>
            ) : (
              (isBookingsView ? bookings : activeBookings).map((b) => {
                const nextAction = NEXT_STATUS_ACTION[b.status];
                return (
                  <div key={b._id} className="bg-white rounded-3xl p-4 shadow-card border border-[#EDEBFF] space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-sm text-[#171638]">{b.customer?.name || 'Customer'}</h3>
                          <span className="text-[11px] font-bold text-[#77758F]">{b.bookingCode}</span>
                        </div>
                        <p className="text-xs font-semibold text-[#7048F5]">{b.serviceCategory}</p>
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#EDEBFF] text-[#5125E8]">{b.status}</span>
                    </div>

                    <p className="text-xs text-[#171638] bg-[#F7F7FF] p-3 rounded-2xl">{b.problemDescription}</p>

                    <div className="flex flex-wrap gap-3 text-xs text-[#77758F]">
                      <span className="flex items-center gap-1">
                        <CalendarCheck className="w-3.5 h-3.5 text-[#5125E8]" />
                        {b.preferredDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#5125E8]" />
                        {b.preferredTime}
                      </span>
                      <span className="font-bold text-[#171638]">Est: ₹{b.estimatedCost?.min}–₹{b.estimatedCost?.max}</span>
                    </div>

                    {b.status === 'Service In Progress' && (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          placeholder="Final quotation ₹ (optional)"
                          value={quoteInputs[b._id] || ''}
                          onChange={(e) => setQuoteInputs({ ...quoteInputs, [b._id]: e.target.value })}
                          className="flex-1 px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F7F7FF]">
                      <button type="button" onClick={() => setSelectedCustomerModal(b)} className="px-3 py-2 rounded-xl bg-[#F7F7FF] text-[#171638] text-xs font-bold">
                        Customer Details
                      </button>
                      {b.customer?._id && (
                        <button type="button" onClick={() => navigate(`/chat?peerId=${b.customer._id}`)} className="px-3 py-2 rounded-xl bg-[#EDEBFF] text-[#5125E8] text-xs font-bold flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" />
                          Chat
                        </button>
                      )}
                      {b.status === 'Pending' && (
                        <button type="button" onClick={() => handleStatusUpdate(b._id, 'Rejected')} className="px-3 py-2 rounded-xl bg-[#EF4444]/10 text-[#EF4444] text-xs font-bold flex items-center gap-1">
                          <X className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      )}
                      {nextAction && (
                        <button type="button" onClick={() => handleStatusUpdate(b._id, nextAction.next)} className="ml-auto px-4 py-2 rounded-xl purple-gradient text-white text-xs font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          {nextAction.label}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}
      </div>

      {selectedCustomerModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-3 shadow-xl">
            <h3 className="text-base font-extrabold text-[#171638]">Customer Details</h3>
            <div className="text-xs space-y-2 text-[#77758F]">
              <p><strong className="text-[#171638]">Name:</strong> {selectedCustomerModal.customer?.name}</p>
              <p><strong className="text-[#171638]">Phone:</strong> {selectedCustomerModal.customer?.phone}</p>
              <p><strong className="text-[#171638]">Address:</strong> {selectedCustomerModal.address}</p>
              <p><strong className="text-[#171638]">Problem:</strong> {selectedCustomerModal.problemDescription}</p>
            </div>
            <div className="flex gap-2 pt-2">
              {selectedCustomerModal.customer?.phone && (
                <a href={`tel:${selectedCustomerModal.customer.phone}`} className="flex-1 py-2.5 rounded-xl bg-[#E8F8F0] text-[#21B875] text-xs font-bold flex items-center justify-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
              )}
              <button type="button" onClick={() => setSelectedCustomerModal(null)} className="flex-1 py-2.5 rounded-xl purple-gradient text-white text-xs font-bold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
