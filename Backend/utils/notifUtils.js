const Notification = require("../Models/notificationSchema");
const { User } = require("../Models/userSchema");
const { sendEmail } = require("./sendEmail");
const logger = require("./logger");

/**
 * Send a notification to a specific user
 * @param {Object} options
 * @param {string} options.recipientId - ID of the user receiving the notification
 * @param {string} options.title - Notification title
 * @param {string} options.message - Notification message body
 * @param {string} options.type - ENUM: INFO, SUCCESS, WARNING, ERROR, ANNOUNCEMENT, APPROVAL, PAYMENT
 * @param {string} options.link - Optional path for frontend navigation
 * @param {Object} options.metadata - Optional extra data
 * @param {string} options.senderId - Optional ID of the user sending the notification
 */
const notify = async ({
  recipientId,
  title,
  message,
  type = "INFO",
  link = null,
  metadata = {},
  senderId = null,
}) => {
  try {
    const user = await User.findById(recipientId).select("email notificationPreferences");
    if (!user) {
      logger.warn(`Notification failed: Recipient ${recipientId} not found.`);
      return;
    }

    const { notificationPreferences } = user;

    // 1. In-App Notification
    if (notificationPreferences.inAppNotifications) {
      const newNotif = new Notification({
        recipient: recipientId,
        sender: senderId,
        title,
        message,
        type,
        link,
        metadata,
      });
      await newNotif.save();
    }

    // 2. Email Notification
    if (notificationPreferences.emailNotifications) {
      // Check specific preference for content type if needed
      // For now, if general email is on, we send.
      try {
        const emailHtml = `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #2563eb;">${title}</h2>
            <p style="color: #374151; line-height: 1.5;">${message}</p>
            ${link ? `<a href="${process.env.FRONTEND_URL}${link}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 10px;">View Details</a>` : ""}
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #9ca3af;">This is an automated notification from SFA Portal. You can manage your notification settings in your profile.</p>
          </div>
        `;
        await sendEmail(user.email, title, emailHtml);
      } catch (emailErr) {
        logger.error(`Email notification failed for ${user.email}:`, emailErr);
      }
    }
  } catch (err) {
    logger.error("Error in notify utility:", err);
  }
};

module.exports = { notify };
