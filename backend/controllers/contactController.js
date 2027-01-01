const { getSigningSecret } = require('../config/security');
const jwt = require('jsonwebtoken');
const ContactMessage = require('../models/ContactMessage');
const { validatePersonName, validateEmail, validatePlainText } = require('../utils/validators');
const { createNotificationHelper } = require('./notificationController');

exports.submitContactMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    const nameRes = validatePersonName(name, 'Name', { required: true, min: 2, max: 100 });
    if (!nameRes.ok) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: nameRes.error, errors: { name: nameRes.error } });
    }
    const emailRes = validateEmail(email, 'Email', { required: true });
    if (!emailRes.ok) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: emailRes.error, errors: { email: emailRes.error } });
    }
    const subjectRes = subject === undefined || subject === null || String(subject).trim() === ''
      ? { ok: true, value: 'General Inquiry' }
      : validatePlainText(subject, 'Subject', { required: false, min: 2, max: 200 });
    if (!subjectRes.ok) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: subjectRes.error, errors: { subject: subjectRes.error } });
    }
    const messageRes = validatePlainText(message, 'Message', { required: true, min: 10, max: 2000, allowNewlines: true });
    if (!messageRes.ok) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: messageRes.error, errors: { message: messageRes.error } });
    }

    const cleanName = nameRes.value;
    const cleanEmail = emailRes.value;
    const cleanSubject = subjectRes.value;
    const cleanMessage = messageRes.value;

    let userId = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, getSigningSecret(), { algorithms: ['HS256'] });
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
