import assert from "node:assert/strict";
import test from "node:test";
import { hasCustomNameCardPhoto, nameCardDisplayName } from "../src/config/gdigitalNameCard.ts";
import {
  DEMO_MENU_CREATE_LIMIT,
  isDemoCreateLimitReached,
  isDemoUser,
  showDemoMoreNav,
  welcomeDelayRemaining,
  DEMO_WELCOME_DELAY_MS,
} from "../src/utils/demoSession.ts";
import { t } from "../src/utils/i18n.ts";

test("demo UI is gated to is_demo employees only", () => {
  assert.equal(isDemoUser(null), false);
  assert.equal(isDemoUser({ is_demo: false }), false);
  assert.equal(isDemoUser({ is_demo: true }), true);
});

test("More navigation item shows only for demo users", () => {
  assert.equal(showDemoMoreNav(null), false);
  assert.equal(showDemoMoreNav({ is_demo: false }), false);
  assert.equal(showDemoMoreNav({ is_demo: true }), true);
  assert.equal(t("en", "nav.more"), "More");
  assert.equal(t("zh", "nav.more"), "更多");
});

test("demo accounts can create up to 10 menu records of each kind", () => {
  assert.equal(DEMO_MENU_CREATE_LIMIT, 10);
  assert.equal(isDemoCreateLimitReached({ is_demo: true }, 9), false);
  assert.equal(isDemoCreateLimitReached({ is_demo: true }, 10), true);
  assert.equal(isDemoCreateLimitReached({ is_demo: false }, 10), false);
  assert.equal(isDemoCreateLimitReached(null, 10), false);
  assert.equal(t("en", "menu.demoItemLimit", { count: 10 }), "Demo accounts can create up to 10 menu items.");
  assert.equal(t("zh", "menu.demoCategoryLimit", { count: 10 }), "演示账号最多只能创建 10 个分类。");
  assert.equal(t("en", "menu.demoOptionLimit", { count: 10 }), "Demo accounts can create up to 10 optional requests.");
  assert.equal(t("en", "listing.demoOrderLimit", { count: 10 }), "Demo accounts can create up to 10 orders.");
  assert.equal(t("zh", "listing.demoOrderLimit", { count: 10 }), "演示账号最多只能创建 10 笔订单。");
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
