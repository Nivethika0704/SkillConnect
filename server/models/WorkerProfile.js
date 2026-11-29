const mongoose = require('mongoose');

const workerProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    profession: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    skills: [{ type: String, trim: true }],
    experience: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    profileImage: { type: String, default: '' },
    location: {
      area: { type: String, default: 'Chennai' },
      city: { type: String, default: 'Chennai' },
      lat: { type: Number, default: 13.0827 },
      lng: { type: Number, default: 80.2707 },
      isSampleLocation: { type: Boolean, default: true },
    },
    availability: {
      type: String,
      enum: ['Available', 'Busy', 'Offline'],
      default: 'Available',
    },
    verificationStatus: {
      type: String,
      enum: ['Not Verified', 'Verification Pending', 'Verified'],
      default: 'Verification Pending',
    },
    priceRange: {
      min: { type: Number, default: 300 },
      max: { type: Number, default: 700 },
    },
    workingHours: { type: String, default: '8:00 AM - 8:00 PM' },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WorkerProfile', workerProfileSchema);

