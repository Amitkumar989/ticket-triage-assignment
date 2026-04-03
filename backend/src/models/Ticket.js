const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true,
    maxlength: 5000,
  },
  category: {
    type: String,
    enum: ['Billing', 'Technical', 'Account', 'Feature Request', 'Security', 'Other'],
  },
  priority: {
    type: String,
    enum: ['P0', 'P1', 'P2', 'P3'],
  },
  urgency: {
    type: Boolean,
  },
  confidence: {
    type: Number,
  },
  keywords: {
    type: [String],
  },
  securityEscalated: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Ticket', ticketSchema);
