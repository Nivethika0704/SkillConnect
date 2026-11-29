const Message = require('../models/Message');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { isDBConnected } = require('../config/db');
const { demoStore, newId } = require('../seed/demoStore');

exports.getConversations = async (req, res) => {
  try {
    const myId = String(req.user._id);
    if (isDBConnected()) {
      const msgs = await Message.find({ $or: [{ senderId: myId }, { receiverId: myId }] }).sort({ createdAt: -1 }).populate('senderId', 'name role profileImage').populate('receiverId', 'name role profileImage');
      const peerMap = new Map();
      for (const m of msgs) {
        const peer = String(m.senderId._id) === myId ? m.receiverId : m.senderId;
        if (peer && !peerMap.has(String(peer._id))) peerMap.set(String(peer._id), { peer: peer.toObject(), lastMessage: m.text, lastMessageAt: m.createdAt });
      }
      return res.json({ conversations: Array.from(peerMap.values()) });
    }
    const msgs = demoStore.messages.filter((m) => String(m.senderId) === myId || String(m.receiverId) === myId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const peerMap = new Map();
    for (const m of msgs) {
      const peerId = String(m.senderId) === myId ? String(m.receiverId) : String(m.senderId);
      if (!peerMap.has(peerId)) {
        const peerUser = demoStore.users.find((u) => String(u._id) === peerId);
        if (peerUser) peerMap.set(peerId, { peer: { _id: peerUser._id, name: peerUser.name, role: peerUser.role, profileImage: peerUser.profileImage }, lastMessage: m.text, lastMessageAt: m.createdAt });
      }
    }
    return res.json({ conversations: Array.from(peerMap.values()) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load conversations.', error: err.message });
  }
};

exports.getMessagesWithUser = async (req, res) => {
  try {
    const myId = String(req.user._id);
    const peerId = String(req.params.peerUserId);
    if (isDBConnected()) {
      const peer = await User.findById(peerId).select('name role profileImage phone');
      const messages = await Message.find({ $or: [{ senderId: myId, receiverId: peerId }, { senderId: peerId, receiverId: myId }] }).sort({ createdAt: 1 });
      return res.json({ peer, messages });
    }
    const peer = demoStore.users.find((u) => String(u._id) === peerId);
    const messages = demoStore.messages.filter((m) => (String(m.senderId) === myId && String(m.receiverId) === peerId) || (String(m.senderId) === peerId && String(m.receiverId) === myId)).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    return res.json({ peer: peer ? { _id: peer._id, name: peer.name, role: peer.role, profileImage: peer.profileImage, phone: peer.phone } : null, messages });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load messages.', error: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, bookingId, text } = req.body;
    if (!receiverId || !text?.trim()) return res.status(400).json({ message: 'Receiver and message text are required.' });
    if (isDBConnected()) {
      const msg = await Message.create({ senderId: req.user._id, receiverId, bookingId: bookingId || null, text: text.trim() });
      return res.status(201).json({ message: msg });
    }
    const msg = { _id: newId(), senderId: req.user._id, receiverId, bookingId: bookingId || null, text: text.trim(), createdAt: new Date().toISOString() };
    demoStore.messages.push(msg);
    return res.status(201).json({ message: msg });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to send message.', error: err.message });
  }
};

exports.createComplaint = async (req, res) => {
  try {
    const { subject, description, bookingId, workerId } = req.body;
    if (!subject?.trim() || !description?.trim()) return res.status(400).json({ message: 'Subject and description are required.' });
    if (isDBConnected()) {
      const complaint = await Complaint.create({ userId: req.user._id, bookingId: bookingId || null, workerId: workerId || null, subject: subject.trim(), description: description.trim() });
      return res.status(201).json({ complaint });
    }
    const complaint = { _id: newId(), userId: req.user._id, bookingId: bookingId || null, workerId: workerId || null, subject: subject.trim(), description: description.trim(), status: 'Open', adminNotes: '', createdAt: new Date().toISOString() };
    demoStore.complaints.unshift(complaint);
    return res.status(201).json({ complaint });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit complaint.', error: err.message });
  }
};

exports.getMyComplaints = async (req, res) => {
  try {
    if (isDBConnected()) {
      const complaints = await Complaint.find({ userId: req.user._id }).sort({ createdAt: -1 });
      return res.json({ complaints });
    }
    return res.json({ complaints: demoStore.complaints.filter((c) => String(c.userId) === String(req.user._id)) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch complaints.', error: err.message });
  }
};

