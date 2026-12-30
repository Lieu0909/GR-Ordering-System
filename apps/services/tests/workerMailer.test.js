import assert from "node:assert/strict";
import test from "node:test";
import { createEnquiryMailer } from "../enquiry-service/src/mailer.js";
import { isCloudflareWorker } from "../utils-services/src/runtime.js";

const smtpSettings = {
  smtpHost: "smtp.example.test",
  smtpPort: "587",
  smtpUser: "mailer",
  smtpPassword: "secret",
  smtpFrom: "noreply@example.test",
  enquiryRecipientEmail: "inbox@example.test",
};

function withNavigator(userAgent, work) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { userAgent },
  });
  return Promise.resolve()
    .then(work)
    .finally(() => {
      if (descriptor) {
        Object.defineProperty(globalThis, "navigator", descriptor);
      } else {
        delete globalThis.navigator;
      }
    });
}

test("isCloudflareWorker is false in the Node test runner", () => {
  assert.equal(isCloudflareWorker(), false);
});

test("enquiry mailer skips SMTP on Cloudflare Workers", async () => {
  await withNavigator("Cloudflare-Workers", async () => {
    let createdTransport = false;
    const mailer = createEnquiryMailer(smtpSettings, () => {
      createdTransport = true;
      return { sendMail: async () => undefined };
    });

    assert.equal(isCloudflareWorker(), true);
    assert.equal(mailer.isConfigured(), false);
    const result = await mailer.sendEnquiry({
      name: "Alex",
      phone: "0123456789",
      remarks: "Need a quote",
    });
    assert.deepEqual(result, { sent: false, skipped: true });
    assert.equal(createdTransport, false);
  });
});
