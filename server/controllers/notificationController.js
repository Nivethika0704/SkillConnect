const Notification = require('../models/Notification');
const { isDBConnected } = require('../config/db');
const { demoStore } = require('../seed/demoStore');

exports.getNotifications = async (req, res) => {
  try {
    if (isDBConnected()) {
      const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(30);
      return res.json({ notifications });
    }
    const notifications = demoStore.notifications.filter((n) => String(n.userId) === String(req.user._id)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json({ notifications });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load notifications.', error: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    if (isDBConnected()) {
      const updated = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { readStatus: true }, { new: true });
      if (!updated) return res.status(404).json({ message: 'Notification not found.' });
      return res.json({ notification: updated });
    }
    const n = demoStore.notifications.find((item) => String(item._id) === String(req.params.id) && String(item.userId) === String(req.user._id));
    if (!n) return res.status(404).json({ message: 'Notification not found.' });
    n.readStatus = true;
    return res.json({ notification: n });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update notification.', error: err.message });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    if (isDBConnected()) {
      await Notification.updateMany({ userId: req.user._id, readStatus: false }, { readStatus: true });
      return res.json({ message: 'All notifications marked as read.' });
    }
    demoStore.notifications.forEach((n) => {
      if (String(n.userId) === String(req.user._id)) n.readStatus = true;
    });
    return res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to mark notifications as read.', error: err.message });
  }
};

