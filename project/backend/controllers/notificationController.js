const Notification = require('../models/Notification');
const NotificationPreference = require('../models/NotificationPreference');

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    notification.isRead = true;
    await notification.save();
    res.json({ success: true, message: 'Marked as read', notification });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.update(
      { isRead: true },
      { where: { userId: req.user.id, isRead: false } }
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPreferences = async (req, res) => {
  try {
    let preferences = await NotificationPreference.findOne({
      where: { userId: req.user.id },
    });
    if (!preferences) {
      preferences = await NotificationPreference.create({ userId: req.user.id });
    }
    res.json({ success: true, preferences });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updatePreferences = async (req, res) => {
  try {
    const { emailEnabled, email, smsEnabled, phone, dueReminders, paymentConfirmations } = req.body;
    let preferences = await NotificationPreference.findOne({
      where: { userId: req.user.id },
    });
    if (!preferences) {
      preferences = await NotificationPreference.create({ userId: req.user.id });
    }
    await preferences.update({
      emailEnabled: emailEnabled !== undefined ? emailEnabled : preferences.emailEnabled,
      email: email !== undefined ? email : preferences.email,
      smsEnabled: smsEnabled !== undefined ? smsEnabled : preferences.smsEnabled,
      phone: phone !== undefined ? phone : preferences.phone,
      dueReminders: dueReminders !== undefined ? dueReminders : preferences.dueReminders,
      paymentConfirmations: paymentConfirmations !== undefined ? paymentConfirmations : preferences.paymentConfirmations,
    });
    res.json({ success: true, message: 'Preferences updated', preferences });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
