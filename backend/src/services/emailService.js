const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendMail({ to, subject, text }) {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      text,
    });
  } catch (err) {
    // Email failures must never crash the app or block the main flow.
    console.error("Email send failed:", err.message);
  }
}

async function notifyOwnerHighCompatibilityInterest({ ownerEmail, tenantName, listingLocation, score }) {
  await sendMail({
    to: ownerEmail,
    subject: `High-compatibility tenant interested in your ${listingLocation} listing`,
    text: `${tenantName} (compatibility score: ${score}/100) has expressed interest in your listing at ${listingLocation}. Log in to review and respond.`,
  });
}

async function notifyTenantInterestDecision({ tenantEmail, listingLocation, decision }) {
  await sendMail({
    to: tenantEmail,
    subject: `Your interest request has been ${decision}`,
    text: `The owner has ${decision} your interest request for the listing at ${listingLocation}.`,
  });
}

module.exports = {
  notifyOwnerHighCompatibilityInterest,
  notifyTenantInterestDecision,
};
