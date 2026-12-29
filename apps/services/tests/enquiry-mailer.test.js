import assert from "node:assert/strict";
import test from "node:test";
import { getSettings } from "../utils-services/src/config.js";
import {
  buildEnquiryEmail,
  createEnquiryMailer,
  escapeHtml,
  isSmtpConfigured,
} from "../enquiry-service/src/mailer.js";

const ORIGINAL_ENV = { ...process.env };

function restoreEnv() {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL_ENV)) {
      delete process.env[key];
    }
  }
  Object.assign(process.env, ORIGINAL_ENV);
}

test.afterEach(restoreEnv);

test("SMTP settings stay optional so the API can start without mail", () => {
  process.env.NODE_ENV = "development";
  process.env.DATABASE_URL = "postgresql://example:example@localhost:5432/example";
  process.env.PLATFORM_ADMIN_USERNAME = "platform";
  process.env.AUTH_SECRET = "local-auth-secret";
  process.env.PLATFORM_ADMIN_PASSWORD = "local-platform-password";
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_PORT;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASSWORD;
  delete process.env.SMTP_FROM;
  delete process.env.ENQUIRY_RECIPIENT_EMAIL;

  const settings = getSettings();
  assert.equal(settings.smtpHost, "");
  assert.equal(settings.enquiryRecipientEmail, "");
  assert.equal(isSmtpConfigured(settings), false);
});

test("enquiry email escapes user input", () => {
  assert.equal(escapeHtml(`<b>"Alex" & Co</b>`), "&lt;b&gt;&quot;Alex&quot; &amp; Co&lt;/b&gt;");
  const message = buildEnquiryEmail({
    name: `<img src=x onerror=alert(1)>`,
    phone: `0123<script>`,
    remarks: `Hello & welcome`,
  });
  assert.match(message.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(message.html, /<img src=x/);
  assert.match(message.html, /Hello &amp; welcome/);
});

test("mailer sends only when every SMTP variable is set", async () => {
  const sent = [];
  const mailer = createEnquiryMailer(
    {
      smtpHost: "smtp.example.test",
      smtpPort: "587",
      smtpUser: "mailer",
      smtpPassword: "secret",
      smtpFrom: "noreply@example.test",
      enquiryRecipientEmail: "inbox@example.test",
    },
    () => ({
      sendMail: async (payload) => {
        sent.push(payload);
      },
    }),
  );
  const result = await mailer.sendEnquiry({
    name: "Alex",
    phone: "0123456789",
    remarks: "Need a quote",
  });
  assert.equal(result.sent, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "inbox@example.test");
  assert.equal(sent[0].from, "noreply@example.test");
});
