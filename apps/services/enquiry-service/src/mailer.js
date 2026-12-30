import nodemailer from "nodemailer";
import { isCloudflareWorker } from "../../utils-services/src/runtime.js";

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function isSmtpConfigured(settings = {}) {
  return Boolean(
    settings.smtpHost &&
      settings.smtpPort &&
      settings.smtpUser &&
      settings.smtpPassword &&
      settings.smtpFrom &&
      settings.enquiryRecipientEmail,
  );
}

export function buildEnquiryEmail({ name, phone, remarks }) {
  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone);
  const safeRemarks = escapeHtml(remarks || "—");
  const text = [
    "New GDigital enquiry",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Remarks: ${remarks || "—"}`,
  ].join("\n");
  const html = `
    <h1>New GDigital enquiry</h1>
    <p><strong>Name:</strong> ${safeName}</p>
    <p><strong>Phone:</strong> ${safePhone}</p>
    <p><strong>Remarks:</strong> ${safeRemarks}</p>
  `.trim();
  return {
    subject: "GDigital enquiry",
    text,
    html,
  };
}

export function createEnquiryMailer(settings, transportFactory = nodemailer.createTransport) {
  return {
    isConfigured() {
      // Nodemailer SMTP needs TCP sockets that Cloudflare Workers do not provide.
      return isSmtpConfigured(settings) && !isCloudflareWorker();
    },
    async sendEnquiry(enquiry) {
      if (!isSmtpConfigured(settings) || isCloudflareWorker()) {
        if (isCloudflareWorker() && isSmtpConfigured(settings)) {
          console.warn(
            "SMTP email is not available on Cloudflare Workers. The enquiry was stored without sending mail.",
          );
        }
        return { sent: false, skipped: true };
      }
      const port = Number.parseInt(String(settings.smtpPort), 10);
      const transporter = transportFactory({
        host: settings.smtpHost,
        port: Number.isInteger(port) ? port : 587,
        secure: port === 465,
        auth: {
          user: settings.smtpUser,
          pass: settings.smtpPassword,
        },
      });
      const message = buildEnquiryEmail(enquiry);
      await transporter.sendMail({
        from: settings.smtpFrom,
        to: settings.enquiryRecipientEmail,
        subject: message.subject,
        text: message.text,
        html: message.html,
      });
      return { sent: true, skipped: false };
    },
  };
}
