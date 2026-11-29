import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Briefcase, CalendarCheck, Check, Flag, FolderPlus, ShieldCheck, Users, X } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import AppLayout from '../components/AppLayout';

export default function AdminDashboardPage() {
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [pendingWorkers, setPendingWorkers] = useState([]);
  const [users, setUsers] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [newCat, setNewCat] = useState({ name: '', description: '', baseMinPrice: 350, baseMaxPrice: 850 });

  const path = location.pathname;
  const activeTab = path.includes('verifications')
    ? 'verifications'
    : path.includes('users')
      ? 'users'
      : path.includes('bookings')
        ? 'bookings'
        : 'overview';

  const loadAllAdminData = async () => {
    try {
      const [dashRes, pendRes, usersRes, bookRes, catRes, compRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/workers/pending'),
        api.get('/admin/users'),
        api.get('/admin/bookings'),
        api.get('/categories'),
        api.get('/admin/complaints'),
      ]);
      setStats(dashRes.data.stats);
      setPendingWorkers(pendRes.data.workers || []);
      setUsers(usersRes.data.users || []);
      setWorkers(usersRes.data.workers || []);
      setBookings(bookRes.data.bookings || []);
      setCategories(catRes.data.categories || []);
      setComplaints(compRes.data.complaints || []);
    } catch {
      toast.error('Failed to load admin dashboard data.');
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const handleVerify = async (workerId) => {
    try {
      await api.put(`/admin/workers/${workerId}/verify`);
      toast.success('Worker verified!');
      loadAllAdminData();
    } catch {
      toast.error('Verification action failed.');
    }
  };

  const handleReject = async (workerId) => {
    try {
      await api.put(`/admin/workers/${workerId}/reject`);
      toast.info('Worker marked as Not Verified.');
      loadAllAdminData();
    } catch {
      toast.error('Action failed.');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', newCat);
      toast.success(`Category "${newCat.name}" added!`);
      setNewCat({ name: '', description: '', baseMinPrice: 350, baseMaxPrice: 850 });
      loadAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add category.');
    }
  };

  const handleComplaintStatus = async (id, status) => {
    try {
      await api.put(`/admin/complaints/${id}`, { status });
      toast.success(`Complaint marked ${status}`);
      loadAllAdminData();
    } catch {
      toast.error('Failed to update complaint.');
    }
  };

  return (
    <AppLayout>
      <div className="purple-gradient text-white px-4 pt-6 pb-10 rounded-b-[2rem] shadow-purple">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6" />
          <div>
            <h1 className="text-xl font-extrabold">Admin Control Panel</h1>
            <p className="text-xs text-white/80">Verify workers, manage categories, bookings & complaints</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-5 space-y-6">
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Customers', value: stats.totalCustomers, color: 'text-[#5125E8]' },
              { label: 'Total Workers', value: stats.totalWorkers, color: 'text-[#7048F5]' },
              { label: 'Verified Workers', value: stats.verifiedWorkers, color: 'text-[#21B875]' },
              { label: 'Pending Verify', value: stats.pendingVerifications, color: 'text-[#FFA726]' },
              { label: 'Total Bookings', value: stats.totalBookings, color: 'text-[#171638]' },
              { label: 'Completed', value: stats.completedBookings, color: 'text-[#21B875]' },
              { label: 'Cancelled', value: stats.cancelledBookings, color: 'text-[#EF4444]' },
              { label: 'Open Complaints', value: stats.openComplaints, color: 'text-[#FFA726]' },
            ].map((card) => (
              <div key={card.label} className="bg-white rounded-2xl p-4 shadow-card border border-[#EDEBFF]">
                <span className="text-[11px] font-semibold text-[#77758F] block">{card.label}</span>
                <span className={`text-2xl font-extrabold ${card.color}`}>{card.value}</span>
              </div>
            ))}
          </div>
        )}

        {(activeTab === 'overview' || activeTab === 'verifications') && (
          <section className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
            <h2 className="text-sm font-extrabold text-[#171638] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#5125E8]" />
              Pending Worker Verifications ({pendingWorkers.length})
            </h2>
            {pendingWorkers.length === 0 ? (
              <p className="text-xs text-[#77758F]">All registered workers are verified.</p>
            ) : (
              <div className="space-y-3">
                {pendingWorkers.map((w) => (
                  <div key={w._id} className="p-3.5 rounded-2xl bg-[#F7F7FF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#171638]">
                        {w.userId?.name} — <span className="text-[#5125E8]">{w.profession}</span>
                      </p>
                      <p className="text-xs text-[#77758F]">
                        {w.category} • {w.experience} • {w.location?.area} • Status: {w.verificationStatus}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => handleVerify(w._id)} className="px-3.5 py-2 rounded-xl bg-[#21B875] text-white text-xs font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button type="button" onClick={() => handleReject(w._id)} className="px-3.5 py-2 rounded-xl bg-[#EF4444]/10 text-[#EF4444] text-xs font-bold flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'overview' && (
          <section className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-4">
            <h2 className="text-sm font-extrabold text-[#171638] flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-[#5125E8]" />
              Manage Service Categories ({categories.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <span key={c._id} className="px-3 py-1.5 rounded-full bg-[#EDEBFF] text-[#5125E8] text-xs font-bold">
                  {c.name} (₹{c.baseMinPrice}–₹{c.baseMaxPrice})
                </span>
              ))}
            </div>

            <form onSubmit={handleAddCategory} className="grid sm:grid-cols-4 gap-2 pt-2 border-t border-[#F7F7FF]">
              <input type="text" required placeholder="New category name" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} className="px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs" />
              <input type="text" placeholder="Description" value={newCat.description} onChange={(e) => setNewCat({ ...newCat, description: e.target.value })} className="px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs" />
              <input type="number" placeholder="Base Min ₹" value={newCat.baseMinPrice} onChange={(e) => setNewCat({ ...newCat, baseMinPrice: e.target.value })} className="px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs" />
              <button type="submit" className="px-4 py-2 rounded-xl purple-gradient text-white text-xs font-bold">Add Category</button>
            </form>
          </section>
        )}

        {(activeTab === 'overview' || activeTab === 'users') && (
          <section className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
            <h2 className="text-sm font-extrabold text-[#171638] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#5125E8]" />
              Registered Users ({users.length}) & Workers ({workers.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#77758F] border-b border-[#EDEBFF]">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F7F7FF]">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="py-2.5 pr-3 font-bold text-[#171638]">{u.name}</td>
                      <td className="py-2.5 pr-3 text-[#77758F]">{u.email}</td>
                      <td className="py-2.5 pr-3">
                        <span className="px-2 py-0.5 rounded-full bg-[#EDEBFF] text-[#5125E8] font-bold uppercase text-[10px]">{u.role}</span>
                      </td>
                      <td className="py-2.5 text-[#77758F]">{u.location?.area || 'Chennai'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(activeTab === 'overview' || activeTab === 'bookings') && (
          <section className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
            <h2 className="text-sm font-extrabold text-[#171638] flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-[#5125E8]" />
              All Bookings ({bookings.length})
            </h2>
            <div className="space-y-2">
              {bookings.map((b) => (
                <div key={b._id} className="p-3 rounded-2xl bg-[#F7F7FF] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-extrabold text-[#171638]">{b.bookingCode}</span> •{' '}
                    <span className="font-semibold text-[#5125E8]">{b.serviceCategory}</span> •{' '}
                    <span className="text-[#77758F]">
                      {b.customerId?.name || 'Customer'} → {b.workerId?.userId?.name || 'Worker'}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white font-bold text-[#171638] border border-[#EDEBFF]">{b.status}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'overview' && (
          <section className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
            <h2 className="text-sm font-extrabold text-[#171638] flex items-center gap-2">
              <Flag className="w-4 h-4 text-[#EF4444]" />
              Complaints & Reports ({complaints.length})
            </h2>
            {complaints.length === 0 ? (
              <p className="text-xs text-[#77758F]">No complaints filed.</p>
            ) : (
              <div className="space-y-2.5">
                {complaints.map((c) => (
                  <div key={c._id} className="p-3.5 rounded-2xl bg-[#F7F7FF] space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#171638]">{c.subject}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white font-bold text-[#5125E8]">{c.status}</span>
                    </div>
                    <p className="text-[#77758F]">{c.description}</p>
                    <div className="flex gap-2">
                      {['Open', 'In Review', 'Resolved'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleComplaintStatus(c._id, st)}
                          className={`px-2.5 py-1 rounded-lg font-bold ${c.status === st ? 'bg-[#5125E8] text-white' : 'bg-white text-[#77758F]'}`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </AppLayout>
  );
}
