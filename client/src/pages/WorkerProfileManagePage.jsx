import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, LogOut, Plus, Star, X } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ALL_SKILLS, CHENNAI_AREAS } from '../utils/locations';
import AppLayout from '../components/AppLayout';

export default function WorkerProfileManagePage() {
  const navigate = useNavigate();
  const { user, workerProfile, refreshMe, logout } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    profession: workerProfile?.profession || '',
    category: workerProfile?.category || 'Plumbing',
    experience: workerProfile?.experience || '',
    description: workerProfile?.description || '',
    workingHours: workerProfile?.workingHours || '',
    minPrice: workerProfile?.priceRange?.min || 350,
    maxPrice: workerProfile?.priceRange?.max || 750,
    area: workerProfile?.location?.area || 'T. Nagar',
    skills: workerProfile?.skills || [],
    profileImage: workerProfile?.profileImage || user?.profileImage || '',
  });
  const [customSkill, setCustomSkill] = useState('');
  const [reviews, setReviews] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (workerProfile?._id) {
      api.get(`/reviews/worker/${workerProfile._id}`).then((res) => setReviews(res.data.reviews || [])).catch(() => {});
    }
  }, [workerProfile?._id]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm((prev) => ({ ...prev, profileImage: reader.result }));
    reader.readAsDataURL(file);
  };

  const addSkill = (skill) => {
    if (!skill.trim()) return;
    if (!form.skills.includes(skill.trim())) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, skill.trim()] }));
    }
    setCustomSkill('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const areaObj = CHENNAI_AREAS.find((a) => a.area === form.area) || CHENNAI_AREAS[0];
      await api.put('/workers/profile', {
        name: form.name,
        phone: form.phone,
        profession: form.profession,
        category: form.category,
        experience: form.experience,
        description: form.description,
        workingHours: form.workingHours,
        skills: form.skills,
        profileImage: form.profileImage,
        location: areaObj,
        priceRange: { min: Number(form.minPrice), max: Number(form.maxPrice) },
      });
      await refreshMe();
      toast.success('Worker profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="purple-gradient text-white px-4 pt-6 pb-16 rounded-b-[2.5rem] shadow-purple text-center">
        <img src={form.profileImage} alt={form.name} className="w-20 h-20 rounded-3xl object-cover mx-auto border-4 border-white/30" />
        <h1 className="text-lg font-extrabold mt-2">{form.name}</h1>
        <p className="text-xs text-white/80">
          {workerProfile?.verificationStatus} • ★ {workerProfile?.averageRating || 0} ({workerProfile?.totalReviews || 0} reviews)
        </p>
      </div>

      <div className="px-4 -mt-10 pb-8 space-y-5">
        <form onSubmit={handleSave} className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#171638]">Edit Professional Profile</h2>
            <label className="text-xs font-bold text-[#5125E8] flex items-center gap-1 cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              Change Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Full Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Profession</label>
              <input type="text" value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Experience</label>
              <input type="text" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Service Area (Chennai)</label>
              <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm">
                {CHENNAI_AREAS.map((a) => (
                  <option key={a.area} value={a.area}>
                    {a.area}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Working Hours</label>
              <input type="text" value={form.workingHours} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Min Price (₹)</label>
              <input type="number" value={form.minPrice} onChange={(e) => setForm({ ...form, minPrice: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Max Price (₹)</label>
              <input type="number" value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold block mb-1">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEBFF] text-sm" />
          </div>

          <div>
            <label className="text-xs font-semibold block mb-1.5">Skills</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.skills.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDEBFF] text-[#5125E8] text-xs font-bold">
                  {s}
                  <button type="button" onClick={() => removeSkill(s)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" value={customSkill} onChange={(e) => setCustomSkill(e.target.value)} placeholder="Add another skill..." className="flex-1 px-3 py-2 rounded-xl border border-[#EDEBFF] text-xs" />
              <button type="button" onClick={() => addSkill(customSkill)} className="px-3 py-2 rounded-xl bg-[#EDEBFF] text-[#5125E8] text-xs font-bold flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {ALL_SKILLS.slice(0, 8).map((s) => (
                <button key={s} type="button" onClick={() => addSkill(s)} className="text-[10px] px-2 py-0.5 rounded-full bg-[#F7F7FF] text-[#77758F] hover:text-[#5125E8]">
                  + {s}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={saving} className="w-full py-3.5 rounded-2xl purple-gradient text-white font-bold text-sm shadow-purple">
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/auth');
            }}
            className="w-full py-3 rounded-2xl bg-[#EF4444]/10 text-[#EF4444] font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </form>

        <div className="bg-white rounded-3xl p-5 shadow-card border border-[#EDEBFF] space-y-3">
          <h2 className="text-sm font-extrabold text-[#171638]">Customer Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="text-xs text-[#77758F]">No reviews yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="p-3 rounded-2xl bg-[#F7F7FF] text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{r.customerName}</span>
                  <span className="text-[#FFA726] flex items-center gap-0.5">
                    <Star className="w-3.5 h-3.5 fill-[#FFA726]" /> {r.rating}
                  </span>
                </div>
                <p className="text-[#77758F]">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
