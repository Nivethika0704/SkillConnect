const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['customer', 'worker', 'admin'], default: 'customer' },
    profileImage: { type: String, default: '' },
    address: { type: String, default: 'T. Nagar, Chennai, Tamil Nadu' },
    location: {
      area: { type: String, default: 'T. Nagar' },
      city: { type: String, default: 'Chennai' },
      lat: { type: Number, default: 13.0418 },
      lng: { type: Number, default: 80.2341 },
      isSampleLocation: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

