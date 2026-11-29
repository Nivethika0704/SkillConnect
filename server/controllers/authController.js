const bcrypt = require('bcryptjs');
const User = require('../models/User');
const WorkerProfile = require('../models/WorkerProfile');
const { isDBConnected } = require('../config/db');
const { demoStore, newId } = require('../seed/demoStore');
const { makeAvatar } = require('../seed/sampleData');
const { signToken, sanitizeUser } = require('../middleware/auth');

exports.register = async (req, res) => {
  try {
    const {
      name, email, phone, password, role = 'customer', address, profileImage, location,
      profession, category, skills, experience, description, workingHours, priceRange,
    } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    const safeRole = role === 'worker' ? 'worker' : 'customer';
    const normalizedEmail = email.trim().toLowerCase();

    const defaultLocation = {
      area: location?.area || 'T. Nagar',
      city: location?.city || 'Chennai',
      lat: Number(location?.lat) || 13.0418,
      lng: Number(location?.lng) || 80.2341,
      isSampleLocation: location?.isSampleLocation !== undefined ? Boolean(location.isSampleLocation) : true,
    };

    const avatar = profileImage || makeAvatar(name, safeRole === 'worker' ? '7048F5' : '5125E8');
    const hashedPassword = await bcrypt.hash(password, 10);

    if (isDBConnected()) {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) return res.status(409).json({ message: 'An account with this email already exists.' });

      const user = await User.create({
        name: name.trim(), email: normalizedEmail, phone: phone.trim(), password: hashedPassword,
        role: safeRole, profileImage: avatar, address: address || `${defaultLocation.area}, ${defaultLocation.city}`, location: defaultLocation,
      });

      let workerProfile = null;
      if (safeRole === 'worker') {
        const parsedSkills = Array.isArray(skills) ? skills : String(skills || category || profession || 'General Service').split(',').map((s) => s.trim()).filter(Boolean);
        workerProfile = await WorkerProfile.create({
          userId: user._id, profession: profession || category || 'Skilled Technician', category: category || 'Plumbing',
          skills: parsedSkills, experience: experience || '1+ years', description: description || 'Reliable skilled worker registered on SkillConnect.',
          profileImage: avatar, location: defaultLocation, availability: 'Available', verificationStatus: 'Verification Pending',
          priceRange: { min: Number(priceRange?.min) || 350, max: Number(priceRange?.max) || 750 }, workingHours: workingHours || '8:00 AM - 8:00 PM',
        });
      }
      const token = signToken(user);
      return res.status(201).json({ token, user: sanitizeUser(user), workerProfile });
    }

    const existingDemo = demoStore.users.find((u) => u.email === normalizedEmail);
    if (existingDemo) return res.status(409).json({ message: 'An account with this email already exists.' });

    const user = {
      _id: newId(), name: name.trim(), email: normalizedEmail, phone: phone.trim(), password: hashedPassword,
      role: safeRole, profileImage: avatar, address: address || `${defaultLocation.area}, ${defaultLocation.city}`, location: defaultLocation,
      createdAt: new Date().toISOString(),
    };
    demoStore.users.push(user);

    let workerProfile = null;
    if (safeRole === 'worker') {
      const parsedSkills = Array.isArray(skills) ? skills : String(skills || category || profession || 'General Service').split(',').map((s) => s.trim()).filter(Boolean);
      workerProfile = {
        _id: newId(), userId: user._id, profession: profession || category || 'Skilled Technician', category: category || 'Plumbing',
        skills: parsedSkills, experience: experience || '1+ years', description: description || 'Reliable skilled worker registered on SkillConnect.',
        profileImage: avatar, location: defaultLocation, availability: 'Available', verificationStatus: 'Verification Pending',
        priceRange: { min: Number(priceRange?.min) || 350, max: Number(priceRange?.max) || 750 }, workingHours: workingHours || '8:00 AM - 8:00 PM',
        averageRating: 0, totalReviews: 0, createdAt: new Date().toISOString(),
      };
      demoStore.workerProfiles.push(workerProfile);
    }

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user), workerProfile });
  } catch (err) {
    return res.status(500).json({ message: 'Registration failed.', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const normalizedEmail = email.trim().toLowerCase();

    let user;
    let workerProfile = null;
    if (isDBConnected()) {
      user = await User.findOne({ email: normalizedEmail });
      if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password.' });
      if (user.role === 'worker') workerProfile = await WorkerProfile.findOne({ userId: user._id });
    } else {
      user = demoStore.users.find((u) => u.email === normalizedEmail);
      if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password.' });
      if (user.role === 'worker') workerProfile = demoStore.workerProfiles.find((wp) => String(wp.userId) === String(user._id)) || null;
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user), workerProfile });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed.', error: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    let workerProfile = null;
    if (req.user.role === 'worker') {
      if (isDBConnected()) workerProfile = await WorkerProfile.findOne({ userId: req.user._id });
      else workerProfile = demoStore.workerProfiles.find((wp) => String(wp.userId) === String(req.user._id)) || null;
    }
    return res.json({ user: req.user, workerProfile });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch current user.', error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address, profileImage, location } = req.body;
    if (isDBConnected()) {
      const updated = await User.findByIdAndUpdate(
        req.user._id,
        { ...(name && { name: name.trim() }), ...(phone && { phone: phone.trim() }), ...(address && { address: address.trim() }), ...(profileImage && { profileImage }), ...(location && { location }) },
        { new: true }
      ).select('-password');
      return res.json({ user: updated });
    }
    const idx = demoStore.users.findIndex((u) => String(u._id) === String(req.user._id));
    if (idx === -1) return res.status(404).json({ message: 'User not found.' });
    if (name) demoStore.users[idx].name = name.trim();
    if (phone) demoStore.users[idx].phone = phone.trim();
    if (address) demoStore.users[idx].address = address.trim();
    if (profileImage) demoStore.users[idx].profileImage = profileImage;
    if (location) demoStore.users[idx].location = location;
    return res.json({ user: sanitizeUser(demoStore.users[idx]) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update profile.', error: err.message });
  }
};

