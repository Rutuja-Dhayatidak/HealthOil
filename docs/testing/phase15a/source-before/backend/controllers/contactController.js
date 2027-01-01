const jwt = require('jsonwebtoken');
const ContactMessage = require('../models/ContactMessage');
const { isValidEmail, normalizeEmail } = require('../utils/sanitize');
const { createNotificationHelper } = require('./notificationController');

exports.submitContactMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = normalizeEmail(email);
    const cleanSubject = typeof subject === 'string' && subject.trim() ? subject.trim().slice(0, 200) : 'General Inquiry';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({ success: false, message: 'Name must be between 2 and 100 characters' });
    }
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      return res.status(400).json({ success: false, message: 'Message must be between 10 and 2000 characters' });
    }

    let userId = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        if (decoded?.id) userId = decoded.id;
      } catch {
        // Guest or expired token still allowed to submit contact inquiry
      }
    }

    const saved = await ContactMessage.create({
      user: userId,
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage
    });

    createNotificationHelper({
      recipient: 'admin',
      type: 'system',
      title: 'New Contact Inquiry',
      message: `${cleanName} (${cleanEmail}) sent a message: "${cleanSubject}"`,
      link: '/admin/support',
      data: { contactId: saved._id }
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been sent to our support team.',
      contact: saved
    });
  } catch (error) {
    console.error('Submit contact message error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit your message. Please try again.' });
  }
};

exports.getAllContactMessagesAdmin = async (req, res) => {
  try {
    const messages = await ContactMessage.find({})
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, messages });
  } catch (error) {
    console.error('Get contact messages error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch contact messages' });
  }
};

exports.updateContactStatusAdmin = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['NEW', 'IN_PROGRESS', 'RESOLVED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after' }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    res.json({ success: true, message: 'Status updated', contact: updated });
  } catch (error) {
    console.error('Update contact status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update status' });
  }
};

exports.deleteContactMessageAdmin = async (req, res) => {
  try {
    const deleted = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    res.json({ success: true, message: 'Contact message deleted successfully' });
  } catch (error) {
    console.error('Delete contact message error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete contact message' });
  }
};
