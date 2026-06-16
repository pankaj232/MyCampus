const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: 1,
    },
    donatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

donationSchema.index({ donor: 1, campaign: 1 });

module.exports = mongoose.model('Donation', donationSchema);
