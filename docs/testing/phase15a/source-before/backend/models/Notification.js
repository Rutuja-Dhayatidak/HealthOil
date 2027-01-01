const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: String,
    default: 'admin',
    index: true
  },
  type: {
    type: String,
    enum: ['approval', 'verification', 'orders', 'returns', 'system', 'users'],
    default: 'system'
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  link: {
    type: String,
    default: '/admin/dashboard'
  },
  unread: {
    type: Boolean,
    default: true,
    index: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);
