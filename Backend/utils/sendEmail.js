const nodemailer = require("nodemailer");
const logger = require("./logger");
const sendEmail = async (to, subject, html) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtpout.secureserver.net",   // GoDaddy SMTP host
      port: 465,                          // SSL Port
      secure: true,                       // SSL MUST be true for 465
      auth: {
        user: process.env.SMTP_EMAIL,     // support@sfa-group.in
        pass: process.env.SMTP_PASSWORD,  // GoDaddy email password
      },
    });

    const mailOptions = {
      from: `"SFA Support" <${process.env.SMTP_EMAIL}>`,
      to,
      subject,
      html, // Use HTML instead of plain text
    };

    await transporter.sendMail(mailOptions);

  } catch (err) {
    logger.error("Email sending failed:", err);
    throw new Error("Email sending failed");
  }
};

module.exports = { sendEmail };
