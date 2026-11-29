const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkerProfile', required: true },
    serviceCategory: { type: String, required: true },
    problemDescription: { type: String, required: true, trim: true },
    uploadedImages: [{ type: String }],
    estimatedCost: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      laborEstimate: { type: String, default: '' },
      materialEstimate: { type: String, default: '' },
      suggestedMaterials: [{ type: String }],
      disclaimer: {
        type: String,
        default: 'Estimated cost only. Final price may change after worker inspection and customer approval.',
      },
    },
    finalQuotation: { type: Number, default: null },
    preferredDate: { type: String, required: true },
    preferredTime: { type: String, required: true },
    address: { type: String, required: true },
    status: {
      type: String,
      enum: [
        'Pending',
        'Accepted',
        'Booking Confirmed',
        'Worker On The Way',
        'Service In Progress',
        'Completed',
        'Rejected',
        'Cancelled',
      ],
      default: 'Pending',
    },
    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);

