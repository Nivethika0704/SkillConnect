const WorkerProfile = require('../models/WorkerProfile');
const User = require('../models/User');
const { isDBConnected } = require('../config/db');
const { demoStore, newId } = require('../seed/demoStore');
const { calculateDistanceKm } = require('../utils/distance');

const CHENNAI_DEFAULT = { lat: 13.0418, lng: 80.2341, area: 'T. Nagar, Chennai' };

function formatWorkerRecord(wp, user, refLat, refLng) {
  const obj = typeof wp.toObject === 'function' ? wp.toObject() : { ...wp };
  const uObj = user ? (typeof user.toObject === 'function' ? user.toObject() : { ...user }) : {};
  const wLat = obj.location?.lat ?? 13.0827;
  const wLng = obj.location?.lng ?? 80.2707;
  const distanceKm = calculateDistanceKm(refLat, refLng, wLat, wLng);

  return {
    ...obj,
    userId: uObj._id || obj.userId,
    name: uObj.name || obj.name || 'SkillConnect Worker',
    email: uObj.email || '',
    phone: uObj.phone || '',
    profileImage: obj.profileImage || uObj.profileImage || '',
    distanceKm,
  };
}

async function fetchAllWorkerRecords(refLat, refLng) {
  if (isDBConnected()) {
    const profiles = await WorkerProfile.find({}).populate('userId', 'name email phone profileImage');
    return profiles.map((wp) => formatWorkerRecord(wp, wp.userId, refLat, refLng));
  }
  return demoStore.workerProfiles.map((wp) => {
    const user = demoStore.users.find((u) => String(u._id) === String(wp.userId));
    return formatWorkerRecord(wp, user, refLat, refLng);
  });
}

function applyWorkerFilters(workers, query) {
  const { category, search, availability, minRating, maxPrice, maxDistanceKm, verifiedOnly, sort } = query;
  let result = [...workers];

  if (category && category !== 'All') {
    const catLower = category.toLowerCase();
    result = result.filter((w) => w.category?.toLowerCase() === catLower);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.profession.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        (w.skills || []).some((s) => s.toLowerCase().includes(q)) ||
        (w.location?.area || '').toLowerCase().includes(q)
    );
  }
  if (availability && availability !== 'All') result = result.filter((w) => w.availability === availability);
  if (verifiedOnly === 'true') result = result.filter((w) => w.verificationStatus === 'Verified');
  if (minRating) {
    const r = Number(minRating);
    if (!Number.isNaN(r)) result = result.filter((w) => w.averageRating >= r);
  }
  if (maxPrice) {
    const p = Number(maxPrice);
    if (!Number.isNaN(p)) result = result.filter((w) => (w.priceRange?.min || 0) <= p);
  }
  if (maxDistanceKm) {
    const d = Number(maxDistanceKm);
    if (!Number.isNaN(d) && d > 0) result = result.filter((w) => w.distanceKm <= d);
  }

  if (sort === 'rating') result.sort((a, b) => b.averageRating - a.averageRating || b.totalReviews - a.totalReviews);
  else if (sort === 'price_low') result.sort((a, b) => (a.priceRange?.min || 0) - (b.priceRange?.min || 0));
  else result.sort((a, b) => a.distanceKm - b.distanceKm);

  return result;
}

exports.getWorkers = async (req, res) => {
  try {
    const refLat = Number(req.query.lat) || CHENNAI_DEFAULT.lat;
    const refLng = Number(req.query.lng) || CHENNAI_DEFAULT.lng;
    const workers = await fetchAllWorkerRecords(refLat, refLng);
    return res.json({ workers: applyWorkerFilters(workers, req.query), referenceLocation: { lat: refLat, lng: refLng } });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load workers.', error: err.message });
  }
};

exports.getNearbyWorkers = async (req, res) => {
  try {
    const hasCoords = req.query.lat !== undefined && req.query.lng !== undefined;
    const refLat = Number(req.query.lat) || CHENNAI_DEFAULT.lat;
    const refLng = Number(req.query.lng) || CHENNAI_DEFAULT.lng;
    const workers = await fetchAllWorkerRecords(refLat, refLng);
    const filtered = applyWorkerFilters(workers, { ...req.query, sort: req.query.sort || 'distance' });
    return res.json({
      workers: filtered,
      referenceLocation: { lat: refLat, lng: refLng, isSampleReference: !hasCoords || req.query.isSample === 'true' },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load nearby workers.', error: err.message });
  }
};

exports.getWorkerById = async (req, res) => {
  try {
    const refLat = Number(req.query.lat) || CHENNAI_DEFAULT.lat;
    const refLng = Number(req.query.lng) || CHENNAI_DEFAULT.lng;
    if (isDBConnected()) {
      const wp = await WorkerProfile.findById(req.params.id).populate('userId', 'name email phone profileImage');
      if (!wp) return res.status(404).json({ message: 'Worker profile not found.' });
      return res.json({ worker: formatWorkerRecord(wp, wp.userId, refLat, refLng) });
    }
    const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(req.params.id));
    if (!wp) return res.status(404).json({ message: 'Worker profile not found.' });
    const user = demoStore.users.find((u) => String(u._id) === String(wp.userId));
    return res.json({ worker: formatWorkerRecord(wp, user, refLat, refLng) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch worker profile.', error: err.message });
  }
};

exports.createWorkerProfile = async (req, res) => {
  try {
    const { profession, category, skills, experience, description, profileImage, location, priceRange, workingHours } = req.body;
    const parsedSkills = Array.isArray(skills) ? skills : String(skills || '').split(',').map((s) => s.trim()).filter(Boolean);

    if (isDBConnected()) {
      const existing = await WorkerProfile.findOne({ userId: req.user._id });
      if (existing) return res.status(400).json({ message: 'Worker profile already exists. Use PUT to update.' });
      const created = await WorkerProfile.create({
        userId: req.user._id, profession: profession || category || 'Technician', category: category || 'Plumbing',
        skills: parsedSkills, experience: experience || '1+ years', description: description || '',
        profileImage: profileImage || req.user.profileImage, location: location || req.user.location,
        priceRange: priceRange || { min: 350, max: 750 }, workingHours: workingHours || '8:00 AM - 8:00 PM',
      });
      return res.status(201).json({ workerProfile: created });
    }

    const existingDemo = demoStore.workerProfiles.find((w) => String(w.userId) === String(req.user._id));
    if (existingDemo) return res.status(400).json({ message: 'Worker profile already exists.' });
    const created = {
      _id: newId(), userId: req.user._id, profession: profession || category || 'Technician', category: category || 'Plumbing',
      skills: parsedSkills, experience: experience || '1+ years', description: description || '',
      profileImage: profileImage || req.user.profileImage, location: location || req.user.location,
      availability: 'Available', verificationStatus: 'Verification Pending', priceRange: priceRange || { min: 350, max: 750 },
      workingHours: workingHours || '8:00 AM - 8:00 PM', averageRating: 0, totalReviews: 0, createdAt: new Date().toISOString(),
    };
    demoStore.workerProfiles.push(created);
    return res.status(201).json({ workerProfile: created });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create worker profile.', error: err.message });
  }
};

exports.updateWorkerProfile = async (req, res) => {
  try {
    const { profession, category, skills, experience, description, profileImage, location, priceRange, workingHours, phone, name } = req.body;
    const parsedSkills = skills ? (Array.isArray(skills) ? skills : String(skills).split(',').map((s) => s.trim()).filter(Boolean)) : undefined;

    if (isDBConnected()) {
      if (name || phone || profileImage) {
        await User.findByIdAndUpdate(req.user._id, { ...(name && { name }), ...(phone && { phone }), ...(profileImage && { profileImage }) });
      }
      const updated = await WorkerProfile.findOneAndUpdate(
        { userId: req.user._id },
        { ...(profession && { profession }), ...(category && { category }), ...(parsedSkills && { skills: parsedSkills }), ...(experience && { experience }), ...(description !== undefined && { description }), ...(profileImage && { profileImage }), ...(location && { location }), ...(priceRange && { priceRange }), ...(workingHours && { workingHours }) },
        { new: true }
      );
      if (!updated) return res.status(404).json({ message: 'Worker profile not found.' });
      return res.json({ workerProfile: updated });
    }

    const uIdx = demoStore.users.findIndex((u) => String(u._id) === String(req.user._id));
    if (uIdx !== -1) {
      if (name) demoStore.users[uIdx].name = name;
      if (phone) demoStore.users[uIdx].phone = phone;
      if (profileImage) demoStore.users[uIdx].profileImage = profileImage;
    }
    const idx = demoStore.workerProfiles.findIndex((w) => String(w.userId) === String(req.user._id));
    if (idx === -1) return res.status(404).json({ message: 'Worker profile not found.' });
    const wp = demoStore.workerProfiles[idx];
    if (profession) wp.profession = profession;
    if (category) wp.category = category;
    if (parsedSkills) wp.skills = parsedSkills;
    if (experience) wp.experience = experience;
    if (description !== undefined) wp.description = description;
    if (profileImage) wp.profileImage = profileImage;
    if (location) wp.location = location;
    if (priceRange) wp.priceRange = priceRange;
    if (workingHours) wp.workingHours = workingHours;
    return res.json({ workerProfile: wp });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update worker profile.', error: err.message });
  }
};

exports.updateAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    if (!['Available', 'Busy', 'Offline'].includes(availability)) {
      return res.status(400).json({ message: 'Availability must be Available, Busy, or Offline.' });
    }
    if (isDBConnected()) {
      const updated = await WorkerProfile.findOneAndUpdate({ userId: req.user._id }, { availability }, { new: true });
      if (!updated) return res.status(404).json({ message: 'Worker profile not found.' });
      return res.json({ workerProfile: updated });
    }
    const wp = demoStore.workerProfiles.find((w) => String(w.userId) === String(req.user._id));
    if (!wp) return res.status(404).json({ message: 'Worker profile not found.' });
    wp.availability = availability;
    return res.json({ workerProfile: wp });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update availability.', error: err.message });
  }
};

