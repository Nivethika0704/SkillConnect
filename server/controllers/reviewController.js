const Review = require('../models/Review');
const Booking = require('../models/Booking');
const WorkerProfile = require('../models/WorkerProfile');
const Notification = require('../models/Notification');
const { isDBConnected } = require('../config/db');
const { demoStore, newId } = require('../seed/demoStore');

exports.createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    const numericRating = Number(rating);
    if (!bookingId || !numericRating || numericRating < 1 || numericRating > 5 || !comment?.trim()) {
      return res.status(400).json({ message: 'Booking ID, rating (1-5), and comment are required.' });
    }

    if (isDBConnected()) {
      const booking = await Booking.findById(bookingId);
      if (!booking) return res.status(404).json({ message: 'Booking not found.' });
      if (String(booking.customerId) !== String(req.user._id)) return res.status(403).json({ message: 'You can only review your own bookings.' });
      if (booking.status !== 'Completed') return res.status(400).json({ message: 'You can only rate a completed service.' });
      if (await Review.findOne({ bookingId })) return res.status(400).json({ message: 'You have already reviewed this booking.' });

      const review = await Review.create({ customerId: req.user._id, workerId: booking.workerId, bookingId: booking._id, rating: numericRating, comment: comment.trim() });
      booking.reviewed = true;
      await booking.save();

      const allWorkerReviews = await Review.find({ workerId: booking.workerId });
      const avg = allWorkerReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(allWorkerReviews.length, 1);
      const wp = await WorkerProfile.findByIdAndUpdate(booking.workerId, { averageRating: Math.round(avg * 10) / 10, totalReviews: allWorkerReviews.length }, { new: true });
      if (wp?.userId) await Notification.create({ userId: wp.userId, title: 'New Customer Review', message: `${req.user.name} rated your service ${numericRating}/5 stars!`, type: 'review', relatedBookingId: booking._id });
      return res.status(201).json({ review });
    }

    const booking = demoStore.bookings.find((b) => String(b._id) === String(bookingId));
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (String(booking.customerId) !== String(req.user._id)) return res.status(403).json({ message: 'You can only review your own bookings.' });
    if (booking.status !== 'Completed') return res.status(400).json({ message: 'You can only rate a completed service.' });
    if (demoStore.reviews.find((r) => String(r.bookingId) === String(bookingId))) return res.status(400).json({ message: 'You have already reviewed this booking.' });

    const review = { _id: newId(), customerId: req.user._id, workerId: booking.workerId, bookingId: booking._id, rating: numericRating, comment: comment.trim(), createdAt: new Date().toISOString() };
    demoStore.reviews.unshift(review);
    booking.reviewed = true;

    const workerReviews = demoStore.reviews.filter((r) => String(r.workerId) === String(booking.workerId));
    const avg = workerReviews.reduce((acc, r) => acc + r.rating, 0) / workerReviews.length;
    const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(booking.workerId));
    if (wp) {
      wp.averageRating = Math.round(avg * 10) / 10;
      wp.totalReviews = workerReviews.length;
      demoStore.notifications.unshift({ _id: newId(), userId: wp.userId, title: 'New Customer Review', message: `${req.user.name} rated your service ${numericRating}/5 stars!`, type: 'review', readStatus: false, relatedBookingId: booking._id, createdAt: new Date().toISOString() });
    }
    return res.status(201).json({ review });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit review.', error: err.message });
  }
};

exports.getWorkerReviews = async (req, res) => {
  try {
    if (isDBConnected()) {
      const reviews = await Review.find({ workerId: req.params.id }).sort({ createdAt: -1 }).populate('customerId', 'name profileImage');
      return res.json({ reviews: reviews.map((r) => ({ ...r.toObject(), customerName: r.customerId?.name || 'Customer', customerImage: r.customerId?.profileImage || '' })) });
    }
    const reviews = demoStore.reviews.filter((r) => String(r.workerId) === String(req.params.id)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((r) => {
      const cust = demoStore.users.find((u) => String(u._id) === String(r.customerId));
      return { ...r, customerName: cust?.name || 'Customer', customerImage: cust?.profileImage || '' };
    });
    return res.json({ reviews });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch worker reviews.', error: err.message });
  }
};

exports.getMyReviews = async (req, res) => {
  try {
    if (isDBConnected()) {
      const reviews = await Review.find({ customerId: req.user._id }).sort({ createdAt: -1 }).populate({ path: 'workerId', populate: { path: 'userId', select: 'name' } });
      return res.json({ reviews: reviews.map((r) => ({ ...r.toObject(), workerName: r.workerId?.userId?.name || 'Worker', workerProfession: r.workerId?.profession || '' })) });
    }
    const reviews = demoStore.reviews.filter((r) => String(r.customerId) === String(req.user._id)).map((r) => {
      const wp = demoStore.workerProfiles.find((w) => String(w._id) === String(r.workerId));
      const wu = wp ? demoStore.users.find((u) => String(u._id) === String(wp.userId)) : null;
      return { ...r, workerName: wu?.name || 'Worker', workerProfession: wp?.profession || '' };
    });
    return res.json({ reviews });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch your reviews.', error: err.message });
  }
};

