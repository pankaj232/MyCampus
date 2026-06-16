const mongoose = require('mongoose');

const CAMPAIGN_CATEGORIES = [
  'Sports Team',
  'Hackathon',
  'Club Activity',
  'Cultural Fest',
  'Medical Emergency',
  'Scholarship Support',
];

const campaignSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      enum: CAMPAIGN_CATEGORIES,
      required: [true, 'Category is required'],
    },
    goalAmount: {
      type: Number,
      required: [true, 'Goal amount is required'],
      min: 1,
    },
    raisedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'rejected', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

campaignSchema.index({ title: 'text', description: 'text' });
campaignSchema.index({ category: 1, raisedAmount: -1 });
campaignSchema.index({ status: 1, deadline: 1 });

module.exports = mongoose.model('Campaign', campaignSchema);
module.exports.CAMPAIGN_CATEGORIES = CAMPAIGN_CATEGORIES;
