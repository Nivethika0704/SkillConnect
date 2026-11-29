const User = require('../models/User');
const WorkerProfile = require('../models/WorkerProfile');
const Booking = require('../models/Booking');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const { isDBConnected } = require('../config/db');
const { demoStore, newId } = require('../seed/demoStore');
const { sanitizeUser } = require('../middleware/auth');

exports.getDashboard = async (req, res) => {
  try {
    if (isDBConnected()) {
      const [totalCustomers, totalWorkers, verifiedWorkers, pendingVerifications, totalBookings, completedBookings, cancelledBookings, openComplaints] = await Promise.all([
        User.countDocuments({ role: 'customer' }),
        WorkerProfile.countDocuments({}),
        WorkerProfile.countDocuments({ verificationStatus: 'Verified' }),
        WorkerProfile.countDocuments({ verificationStatus: { $in: ['Verification Pending', 'Not Verified'] } }),
        Booking.countDocuments({}),
        Booking.countDocuments({ status: 'Completed' }),
        Booking.countDocuments({ status: 'Cancelled' }),
        Complaint.countDocuments({ status: { $ne: 'Resolved' } }),
      ]);
      return res.json({ stats: { totalCustomers, totalWorkers, verifiedWorkers, pendingVerifications, totalBookings, completedBookings, cancelledBookings, openComplaints } });
    }
    return res.json({
      stats: {
        totalCustomers: demoStore.users.filter((u) => u.role === 'customer').length,
        totalWorkers: demoStore.workerProfiles.length,
        verifiedWorkers: demoStore.workerProfiles.filter((w) => w.verificationStatus === 'Verified').length,
        pendingVerifications: demoStore.workerProfiles.filter((w) => w.verificationStatus !== 'Verified').length,
        totalBookings: demoStore.bookings.length,
        completedBookings: demoStore.bookings.filter((b) => b.status === 'Completed').length,
        cancelledBookings: demoStore.bookings.filter((b) => b.status === 'Cancelled').length,
        openComplaints: demoStore.complaints.filter((c) => c.status !== 'Resolved').length,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load admin stats.', error: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    if (isDBConnected()) {
      const users = await User.find({}).select('-password').sort({ createdAt: -1 });
      const workers = await WorkerProfile.find({}).populate('userId', 'name email phone profileImage');
      return res.json({ users, workers });
    }
    const users = demoStore.users.map(sanitizeUser);
    const workers = demoStore.workerProfiles.map((wp) => {
      const u = demoStore.users.find((user) => String(user._id) === String(wp.userId));
      return { ...wp, userId: u ? { _id: u._id, name: u.name, email: u.email, phone: u.phone, profileImage: u.profileImage } : null };
    });
    return res.json({ users, workers });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch users.', error: err.message });
  }
};

exports.getPendingWorkers = async (req, res) => {
  try {
    if (isDBConnected()) {
      const workers = await WorkerProfile.find({ verificationStatus: { $in: ['Verification Pending', 'Not Verified'] } }).populate('userId', 'name email phone profileImage');
      return res.json({ workers });
    }
    const workers = demoStore.workerProfiles.filter((w) => w.verificationStatus !== 'Verified').map((wp) => {
      const u = demoStore.users.find((user) => String(user._id) === String(wp.userId));
      return { ...wp, userId: u ? { _id: u._id, name: u.name, email: u.email, phone: u.phone, profileImage: u.profileImage } : null };
    });
    return res.json({ workers });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load pending workers.', error: err.message });
  }
};

exports.verifyWorker = async (req, res) => {
  try {
    if (isDBConnected()) {
      const wp = await WorkerProfile.findByIdAndUpdate(req.params.id, { verificationStatus: 'Verified' }, { new: true }).populate('userId', 'name email phone');
      if (!wp) return res.status(404).json({ message: 'Worker not found.' });
      await Notification.create({ userId: wp.userId._id, title: 'Profile Verified!', message: 'Your SkillConnect worker profile has been verified by the Admin.', type: 'verification' });
      return res.json({ worker: wp });
    }
    const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(req.params.id));
    if (!wp) return res.status(404).json({ message: 'Worker not found.' });
    wp.verificationStatus = 'Verified';
    demoStore.notifications.unshift({ _id: newId(), userId: wp.userId, title: 'Profile Verified!', message: 'Your SkillConnect worker profile has been verified by the Admin.', type: 'verification', readStatus: false, createdAt: new Date().toISOString() });
    return res.json({ worker: wp });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to verify worker.', error: err.message });
  }
};

exports.rejectWorker = async (req, res) => {
  try {
    if (isDBConnected()) {
      const wp = await WorkerProfile.findByIdAndUpdate(req.params.id, { verificationStatus: 'Not Verified' }, { new: true }).populate('userId', 'name email phone');
      if (!wp) return res.status(404).json({ message: 'Worker not found.' });
      await Notification.create({ userId: wp.userId._id, title: 'Verification Update', message: 'Your worker verification was not approved. Please review your profile details.', type: 'verification' });
      return res.json({ worker: wp });
    }
    const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(req.params.id));
    if (!wp) return res.status(404).json({ message: 'Worker not found.' });
    wp.verificationStatus = 'Not Verified';
    demoStore.notifications.unshift({ _id: newId(), userId: wp.userId, title: 'Verification Update', message: 'Your worker verification was not approved. Please review your profile details.', type: 'verification', readStatus: false, createdAt: new Date().toISOString() });
    return res.json({ worker: wp });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update verification status.', error: err.message });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    if (isDBConnected()) {
      const bookings = await Booking.find({}).sort({ createdAt: -1 }).populate('customerId', 'name email phone').populate({ path: 'workerId', populate: { path: 'userId', select: 'name phone' } });
      return res.json({ bookings });
    }
    const bookings = demoStore.bookings.map((b) => {
      const customer = demoStore.users.find((u) => String(u._id) === String(b.customerId));
      const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(b.workerId));
      const wu = wp ? demoStore.users.find((u) => String(u._id) === String(wp.userId)) : null;
      return {
        ...b,
        customerId: customer ? { _id: customer._id, name: customer.name, email: customer.email, phone: customer.phone } : null,
        workerId: wp ? { _id: wp._id, profession: wp.profession, userId: wu ? { name: wu.name, phone: wu.phone } : null } : null,
      };
    });
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch bookings.', error: err.message });
  }
};

exports.getComplaints = async (req, res) => {
  try {
    if (isDBConnected()) {
      const complaints = await Complaint.find({}).sort({ createdAt: -1 }).populate('userId', 'name email role').populate('bookingId', 'bookingCode serviceCategory');
      return res.json({ complaints });
    }
    const complaints = demoStore.complaints.map((c) => {
      const user = demoStore.users.find((u) => String(u._id) === String(c.userId));
      const booking = demoStore.bookings.find((b) => String(b._id) === String(c.bookingId));
      return {
        ...c,
        userId: user ? { _id: user._id, name: user.name, email: user.email, role: user.role } : null,
        bookingId: booking ? { _id: booking._id, bookingCode: booking.bookingCode, serviceCategory: booking.serviceCategory } : null,
      };
    });
    return res.json({ complaints });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load complaints.', error: err.message });
  }
};

exports.updateComplaint = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    if (!['Open', 'In Review', 'Resolved'].includes(status)) return res.status(400).json({ message: 'Invalid complaint status.' });
    if (isDBConnected()) {
      const complaint = await Complaint.findByIdAndUpdate(req.params.id, { status, ...(adminNotes !== undefined && { adminNotes }) }, { new: true });
      if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
      return res.json({ complaint });
    }
    const complaint = demoStore.complaints.find((c) => String(c._id) === String(req.params.id));
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    complaint.status = status;
    if (adminNotes !== undefined) complaint.adminNotes = adminNotes;
    return res.json({ complaint });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update complaint.', error: err.message });
  }
};

