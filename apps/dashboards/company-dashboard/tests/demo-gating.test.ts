import assert from "node:assert/strict";
import test from "node:test";
import { hasCustomNameCardPhoto, nameCardDisplayName } from "../src/config/gdigitalNameCard.ts";
import {
  isDemoUser,
  welcomeDelayRemaining,
  DEMO_WELCOME_DELAY_MS,
} from "../src/utils/demoSession.ts";
import { t } from "../src/utils/i18n.ts";

test("demo UI is gated to is_demo employees only", () => {
  assert.equal(isDemoUser(null), false);
  assert.equal(isDemoUser({ is_demo: false }), false);
  assert.equal(isDemoUser({ is_demo: true }), true);
});

test("welcome popup waits 3 seconds after login", () => {
  assert.equal(DEMO_WELCOME_DELAY_MS, 3000);
  assert.equal(welcomeDelayRemaining(1_000, 1_000), 3000);
  assert.equal(welcomeDelayRemaining(1_000, 2_500), 1500);
  assert.equal(welcomeDelayRemaining(1_000, 5_000), 0);
});

test("name card keeps obvious placeholders until Grace supplies values", () => {
  assert.equal(nameCardDisplayName("PLACEHOLDER_NAME_CARD_NAME"), "");
  assert.equal(hasCustomNameCardPhoto("PLACEHOLDER_PROFILE_PICTURE_PATH"), false);
  assert.equal(hasCustomNameCardPhoto("/gdigital-pos-logo.png"), true);
});

test("GDigital strings exist in English and Chinese", () => {
  assert.equal(t("en", "gdigital.welcomeTitle"), "Welcome to GDigital!");
  assert.equal(t("zh", "gdigital.welcomeTitle"), "欢迎体验 GDigital！");
  assert.equal(t("en", "gdigital.send"), "Send Enquiry");
  assert.equal(t("zh", "gdigital.send"), "提交咨询");
  assert.equal(t("en", "gdigital.copyright"), "© 2026 GDigital");
  assert.equal(t("zh", "gdigital.copyright"), "© 2026 GDigital");
  assert.equal(t("en", "gdigital.switchLanguage"), "Switch language");
  assert.equal(t("zh", "gdigital.switchLanguage"), "切换语言");
  assert.equal(t("en", "gdigital.aboutHeadingLead"), "Technology.");
  assert.equal(t("zh", "gdigital.aboutHeadingLead"), "科技。");
});
