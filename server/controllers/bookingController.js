const Booking = require('../models/Booking');
const WorkerProfile = require('../models/WorkerProfile');
const Notification = require('../models/Notification');
const { isDBConnected } = require('../config/db');
const { demoStore, newId } = require('../seed/demoStore');
const { estimateServiceCost } = require('../utils/pricingEngine');

async function createNotificationRecord({ userId, title, message, type = 'booking', relatedBookingId = null }) {
  if (isDBConnected()) {
    await Notification.create({ userId, title, message, type, relatedBookingId });
  } else {
    demoStore.notifications.unshift({ _id: newId(), userId, title, message, type, readStatus: false, relatedBookingId, createdAt: new Date().toISOString() });
  }
}

function enrichDemoBooking(b) {
  const customer = demoStore.users.find((u) => String(u._id) === String(b.customerId));
  const workerProfile = demoStore.workerProfiles.find((w) => String(w._id) === String(b.workerId));
  const workerUser = workerProfile ? demoStore.users.find((u) => String(u._id) === String(workerProfile.userId)) : null;

  return {
    ...b,
    customer: customer ? { _id: customer._id, name: customer.name, phone: customer.phone, email: customer.email, profileImage: customer.profileImage } : null,
    worker: workerProfile ? {
      _id: workerProfile._id, userId: workerProfile.userId, name: workerUser?.name || 'Worker', phone: workerUser?.phone || '',
      profession: workerProfile.profession, category: workerProfile.category, profileImage: workerProfile.profileImage || workerUser?.profileImage || '',
      averageRating: workerProfile.averageRating, location: workerProfile.location,
    } : null,
  };
}

async function enrichMongoBooking(b) {
  const obj = b.toObject();
  const customer = b.customerId;
  const wp = b.workerId;
  const workerUser = wp?.userId;
  return {
    ...obj,
    customerId: customer?._id || obj.customerId,
    workerId: wp?._id || obj.workerId,
    customer: customer ? { _id: customer._id, name: customer.name, phone: customer.phone, email: customer.email, profileImage: customer.profileImage } : null,
    worker: wp ? {
      _id: wp._id, userId: workerUser?._id || wp.userId, name: workerUser?.name || 'Worker', phone: workerUser?.phone || '',
      profession: wp.profession, category: wp.category, profileImage: wp.profileImage || workerUser?.profileImage || '',
      averageRating: wp.averageRating, location: wp.location,
    } : null,
  };
}

exports.estimateCost = async (req, res) => {
  try {
    const { serviceCategory, problemDescription, workerId } = req.body;
    let workerPriceRange = null;
    if (workerId) {
      if (isDBConnected()) {
        const wp = await WorkerProfile.findById(workerId);
        workerPriceRange = wp?.priceRange;
      } else {
        const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(workerId));
        workerPriceRange = wp?.priceRange;
      }
    }
    return res.json({ estimate: estimateServiceCost(serviceCategory || 'Plumbing', problemDescription || '', workerPriceRange) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to calculate estimate.', error: err.message });
  }
};

exports.createBooking = async (req, res) => {
  try {
    const { workerId, serviceCategory, problemDescription, uploadedImages, preferredDate, preferredTime, address } = req.body;
    if (!workerId || !problemDescription || !preferredDate || !preferredTime || !address) {
      return res.status(400).json({ message: 'Worker, problem description, date, time, and address are required.' });
    }
    const bookingCode = `SC-${Math.floor(1000 + Math.random() * 9000)}`;

    if (isDBConnected()) {
      const wp = await WorkerProfile.findById(workerId);
      if (!wp) return res.status(404).json({ message: 'Selected worker not found.' });
      const cat = serviceCategory || wp.category;
      const estimatedCost = estimateServiceCost(cat, problemDescription, wp.priceRange);
      const booking = await Booking.create({
        bookingCode, customerId: req.user._id, workerId: wp._id, serviceCategory: cat,
        problemDescription: problemDescription.trim(), uploadedImages: Array.isArray(uploadedImages) ? uploadedImages.slice(0, 3) : [],
        estimatedCost, preferredDate, preferredTime, address: address.trim(), status: 'Pending',
      });
      await createNotificationRecord({
        userId: wp.userId, title: 'New Booking Request',
        message: `${req.user.name} requested ${cat} service (${bookingCode}) for ${preferredDate} at ${preferredTime}.`,
        relatedBookingId: booking._id,
      });
      const populated = await Booking.findById(booking._id).populate('customerId', 'name phone email profileImage').populate({ path: 'workerId', populate: { path: 'userId', select: 'name phone profileImage' } });
      return res.status(201).json({ booking: await enrichMongoBooking(populated) });
    }

    const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(workerId));
    if (!wp) return res.status(404).json({ message: 'Selected worker not found.' });
    const cat = serviceCategory || wp.category;
    const estimatedCost = estimateServiceCost(cat, problemDescription, wp.priceRange);
    const booking = {
      _id: newId(), bookingCode, customerId: req.user._id, workerId: wp._id, serviceCategory: cat,
      problemDescription: problemDescription.trim(), uploadedImages: Array.isArray(uploadedImages) ? uploadedImages.slice(0, 3) : [],
      estimatedCost, finalQuotation: null, preferredDate, preferredTime, address: address.trim(),
      status: 'Pending', reviewed: false, createdAt: new Date().toISOString(),
    };
    demoStore.bookings.unshift(booking);
    await createNotificationRecord({
      userId: wp.userId, title: 'New Booking Request',
      message: `${req.user.name} requested ${cat} service (${bookingCode}) for ${preferredDate} at ${preferredTime}.`,
      relatedBookingId: booking._id,
    });
    return res.status(201).json({ booking: enrichDemoBooking(booking) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create booking.', error: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    if (isDBConnected()) {
      const bookings = await Booking.find({ customerId: req.user._id }).sort({ createdAt: -1 }).populate('customerId', 'name phone email profileImage').populate({ path: 'workerId', populate: { path: 'userId', select: 'name phone profileImage' } });
      return res.json({ bookings: await Promise.all(bookings.map(enrichMongoBooking)) });
    }
    const bookings = demoStore.bookings.filter((b) => String(b.customerId) === String(req.user._id)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(enrichDemoBooking);
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch bookings.', error: err.message });
  }
};

exports.getWorkerBookings = async (req, res) => {
  try {
    if (isDBConnected()) {
      const wp = await WorkerProfile.findOne({ userId: req.user._id });
      if (!wp) return res.status(404).json({ message: 'Worker profile not found.' });
      const bookings = await Booking.find({ workerId: wp._id }).sort({ createdAt: -1 }).populate('customerId', 'name phone email profileImage').populate({ path: 'workerId', populate: { path: 'userId', select: 'name phone profileImage' } });
      return res.json({ bookings: await Promise.all(bookings.map(enrichMongoBooking)) });
    }
    const wp = demoStore.workerProfiles.find((w) => String(w.userId) === String(req.user._id));
    if (!wp) return res.status(404).json({ message: 'Worker profile not found.' });
    const bookings = demoStore.bookings.filter((b) => String(b.workerId) === String(wp._id)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(enrichDemoBooking);
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch worker bookings.', error: err.message });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    if (isDBConnected()) {
      const booking = await Booking.findById(req.params.id).populate('customerId', 'name phone email profileImage').populate({ path: 'workerId', populate: { path: 'userId', select: 'name phone profileImage' } });
      if (!booking) return res.status(404).json({ message: 'Booking not found.' });
      return res.json({ booking: await enrichMongoBooking(booking) });
    }
    const booking = demoStore.bookings.find((b) => String(b._id) === String(req.params.id));
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    return res.json({ booking: enrichDemoBooking(booking) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch booking.', error: err.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, finalQuotation } = req.body;
    const validStatuses = ['Accepted', 'Booking Confirmed', 'Worker On The Way', 'Service In Progress', 'Completed', 'Rejected'];
    if (!validStatuses.includes(status)) return res.status(400).json({ message: `Invalid booking status: ${status}` });
    const normalizedStatus = status === 'Accepted' ? 'Booking Confirmed' : status;

    if (isDBConnected()) {
      const wp = await WorkerProfile.findOne({ userId: req.user._id });
      const booking = await Booking.findById(req.params.id);
      if (!booking) return res.status(404).json({ message: 'Booking not found.' });
      if (req.user.role !== 'admin' && (!wp || String(booking.workerId) !== String(wp._id))) return res.status(403).json({ message: 'Not authorized to update this booking.' });
      booking.status = normalizedStatus;
      if (finalQuotation !== undefined && finalQuotation !== null && finalQuotation !== '') booking.finalQuotation = Number(finalQuotation);
      await booking.save();
      await createNotificationRecord({ userId: booking.customerId, title: `Booking ${normalizedStatus}`, message: `Your booking ${booking.bookingCode} (${booking.serviceCategory}) is now: ${normalizedStatus}.`, relatedBookingId: booking._id });
      const populated = await Booking.findById(booking._id).populate('customerId', 'name phone email profileImage').populate({ path: 'workerId', populate: { path: 'userId', select: 'name phone profileImage' } });
      return res.json({ booking: await enrichMongoBooking(populated) });
    }

    const wp = demoStore.workerProfiles.find((w) => String(w.userId) === String(req.user._id));
    const booking = demoStore.bookings.find((b) => String(b._id) === String(req.params.id));
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (req.user.role !== 'admin' && (!wp || String(booking.workerId) !== String(wp._id))) return res.status(403).json({ message: 'Not authorized to update this booking.' });
    booking.status = normalizedStatus;
    if (finalQuotation !== undefined && finalQuotation !== null && finalQuotation !== '') booking.finalQuotation = Number(finalQuotation);
    await createNotificationRecord({ userId: booking.customerId, title: `Booking ${normalizedStatus}`, message: `Your booking ${booking.bookingCode} (${booking.serviceCategory}) is now: ${normalizedStatus}.`, relatedBookingId: booking._id });
    return res.json({ booking: enrichDemoBooking(booking) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update booking status.', error: err.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const cancellable = ['Pending', 'Accepted', 'Booking Confirmed'];
    if (isDBConnected()) {
      const booking = await Booking.findById(req.params.id).populate('workerId');
      if (!booking) return res.status(404).json({ message: 'Booking not found.' });
      if (String(booking.customerId) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Not authorized to cancel this booking.' });
      if (!cancellable.includes(booking.status)) return res.status(400).json({ message: `Cannot cancel booking once it is "${booking.status}".` });
      booking.status = 'Cancelled';
      await booking.save();
      if (booking.workerId?.userId) await createNotificationRecord({ userId: booking.workerId.userId, title: 'Booking Cancelled', message: `${req.user.name} cancelled booking ${booking.bookingCode}.`, relatedBookingId: booking._id });
      const populated = await Booking.findById(booking._id).populate('customerId', 'name phone email profileImage').populate({ path: 'workerId', populate: { path: 'userId', select: 'name phone profileImage' } });
      return res.json({ booking: await enrichMongoBooking(populated) });
    }

    const booking = demoStore.bookings.find((b) => String(b._id) === String(req.params.id));
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (String(booking.customerId) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Not authorized to cancel this booking.' });
    if (!cancellable.includes(booking.status)) return res.status(400).json({ message: `Cannot cancel booking once it is "${booking.status}".` });
    booking.status = 'Cancelled';
    const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(booking.workerId));
    if (wp) await createNotificationRecord({ userId: wp.userId, title: 'Booking Cancelled', message: `${req.user.name} cancelled booking ${booking.bookingCode}.`, relatedBookingId: booking._id });
    return res.json({ booking: enrichDemoBooking(booking) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to cancel booking.', error: err.message });
  }
};

