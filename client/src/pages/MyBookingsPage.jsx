import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Flag, MessageSquare, Phone, Star, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import AppLayout from '../components/AppLayout';

const TIMELINE_STEPS = ['Booking Confirmed', 'Worker On The Way', 'Service In Progress', 'Completed'];

const STATUS_BADGE = {
  Pending: 'bg-[#FFF4E5] text-[#FFA726]',
  Accepted: 'bg-[#EDEBFF] text-[#5125E8]',
  'Booking Confirmed': 'bg-[#EDEBFF] text-[#5125E8]',
  'Worker On The Way': 'bg-[#EDEBFF] text-[#7048F5]',
  'Service In Progress': 'bg-[#FFF4E5] text-[#FFA726]',
  Completed: 'bg-[#E8F8F0] text-[#21B875]',
  Rejected: 'bg-[#EF4444]/10 text-[#EF4444]',
  Cancelled: 'bg-gray-100 text-[#77758F]',
};

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [complaintModal, setComplaintModal] = useState(null);
  const [complaintData, setComplaintData] = useState({ subject: '', description: '' });

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data.bookings || []);
    } catch {
      toast.error('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled.');
      loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel booking.');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', { bookingId: reviewModal._id, rating, comment });
      toast.success('Thank you! Your review has been submitted.');
      setReviewModal(null);
      setComment('');
      setRating(5);
      loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review.');
    }
  };

  const submitComplaint = async (e) => {
    e.preventDefault();
    try {
      await api.post('/complaints', {
        bookingId: complaintModal._id,
        workerId: complaintModal.workerId,
        subject: complaintData.subject,
        description: complaintData.description,
      });
      toast.success('Report submitted. Admin support will review it.');
      setComplaintModal(null);
      setComplaintData({ subject: '', description: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint.');
    }
  };

  return (
    <AppLayout>
      <div className="purple-gradient text-white px-4 pt-6 pb-8 rounded-b-[2rem] shadow-purple">
        <h1 className="text-xl font-extrabold">My Bookings</h1>
        <p className="text-xs text-white/80 mt-0.5">Track progress, contact workers, and rate completed services</p>
      </div>

      <div className="px-4 py-5 space-y-4">
        {loading ? (
          [1, 2].map((i) => <div key={i} className="h-48 bg-white rounded-3xl animate-pulse" />)
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center shadow-card border border-[#EDEBFF]">
            <p className="font-bold text-[#171638]">No bookings yet</p>
            <p className="text-xs text-[#77758F] mt-1">Explore nearby skilled workers to book your first service.</p>
            <button type="button" onClick={() => navigate('/nearby')} className="mt-4 px-5 py-2.5 rounded-xl purple-gradient text-white text-xs font-bold">
              Find Workers
            </button>
          </div>
        ) : (
          bookings.map((b) => {
            const activeIdx = TIMELINE_STEPS.indexOf(b.status === 'Accepted' ? 'Booking Confirmed' : b.status);
            const canCancel = ['Pending', 'Accepted', 'Booking Confirmed'].includes(b.status);

            return (
              <div key={b._id} className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src={b.worker?.profileImage} alt={b.worker?.name} className="w-12 h-12 rounded-2xl object-cover border border-[#EDEBFF]" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-[#171638] text-sm">{b.worker?.name}</h3>
                        <span className="text-[11px] font-bold text-[#77758F]">{b.bookingCode}</span>
                      </div>
                      <p className="text-xs font-semibold text-[#7048F5]">{b.serviceCategory}</p>
                    </div>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS_BADGE[b.status] || 'bg-gray-100 text-[#77758F]'}`}>
                    {b.status}
                  </span>
                </div>

                <div className="bg-[#F7F7FF] rounded-2xl p-3 space-y-1.5 text-xs">
                  <p className="text-[#171638] font-medium">{b.problemDescription}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#77758F] pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#5125E8]" />
                      {b.preferredDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#5125E8]" />
                      {b.preferredTime}
                    </span>
                    <span className="font-bold text-[#171638]">
                      Est: ₹{b.estimatedCost?.min}–₹{b.estimatedCost?.max}
                      {b.finalQuotation ? ` • Final: ₹${b.finalQuotation}` : ''}
                    </span>
                  </div>
                </div>

                {!['Rejected', 'Cancelled'].includes(b.status) && (
                  <div className="pt-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {TIMELINE_STEPS.map((step, idx) => {
                        const completed = activeIdx >= idx;
                        return (
                          <div key={step} className="flex flex-col items-center text-center">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold mb-1 ${
                                completed
                                  ? 'bg-[#21B875] text-white'
                                  : b.status === 'Pending' && idx === 0
                                    ? 'bg-[#FFA726] text-white'
                                    : 'bg-[#EDEBFF] text-[#77758F]'
                              }`}
                            >
                              {completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                            </div>
                            <span className={`text-[10px] leading-tight font-semibold ${completed ? 'text-[#171638]' : 'text-[#77758F]'}`}>
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F7F7FF]">
                  {b.worker?.phone && (
                    <a href={`tel:${b.worker.phone}`} className="px-3.5 py-2 rounded-xl bg-[#E8F8F0] text-[#21B875] text-xs font-bold flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      Call Worker
                    </a>
                  )}
                  {b.worker?.userId && (
                    <button
                      type="button"
                      onClick={() => navigate(`/chat?peerId=${b.worker.userId}`)}
                      className="px-3.5 py-2 rounded-xl bg-[#EDEBFF] text-[#5125E8] text-xs font-bold flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Chat
                    </button>
                  )}
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancel(b._id)}
                      className="px-3.5 py-2 rounded-xl bg-[#EF4444]/10 text-[#EF4444] text-xs font-bold flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel Booking
                    </button>
                  )}
                  {b.status === 'Completed' && !b.reviewed && (
                    <button
                      type="button"
                      onClick={() => setReviewModal(b)}
                      className="px-3.5 py-2 rounded-xl purple-gradient text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Star className="w-3.5 h-3.5" />
                      Rate Service
                    </button>
                  )}
                  {b.reviewed && (
                    <span className="px-3 py-2 rounded-xl bg-[#E8F8F0] text-[#21B875] text-xs font-bold">Reviewed ✓</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setComplaintModal(b)}
                    className="ml-auto px-3 py-2 rounded-xl text-[#77758F] hover:text-[#EF4444] text-xs font-semibold flex items-center gap-1"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Report
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {reviewModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={submitReview} className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-lg font-extrabold text-[#171638]">Rate {reviewModal.worker?.name}</h3>
            <p className="text-xs text-[#77758F]">Booking {reviewModal.bookingCode} • {reviewModal.serviceCategory}</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setRating(star)} className="p-1">
                  <Star className={`w-8 h-8 ${star <= rating ? 'fill-[#FFA726] text-[#FFA726]' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your feedback about punctuality, quality, and pricing..."
              className="w-full p-3 rounded-2xl border border-[#EDEBFF] text-sm"
            />
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setReviewModal(null)} className="px-4 py-2 rounded-xl text-xs font-bold text-[#77758F]">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2.5 rounded-xl purple-gradient text-white text-xs font-bold">
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}

      {complaintModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={submitComplaint} className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-lg font-extrabold text-[#171638]">Report an Issue</h3>
            <input
              type="text"
              required
              value={complaintData.subject}
              onChange={(e) => setComplaintData({ ...complaintData, subject: e.target.value })}
              placeholder="Issue subject"
              className="w-full p-3 rounded-2xl border border-[#EDEBFF] text-sm"
            />
            <textarea
              required
              rows={3}
              value={complaintData.description}
              onChange={(e) => setComplaintData({ ...complaintData, description: e.target.value })}
              placeholder="Describe the issue for Admin review..."
              className="w-full p-3 rounded-2xl border border-[#EDEBFF] text-sm"
            />
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setComplaintModal(null)} className="px-4 py-2 rounded-xl text-xs font-bold text-[#77758F]">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#EF4444] text-white text-xs font-bold">
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </AppLayout>
  );
}
