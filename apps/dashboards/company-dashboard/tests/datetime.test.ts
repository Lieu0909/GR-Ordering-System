import assert from "node:assert/strict";
import test from "node:test";
import {
  calendarMonthCells,
  comparePickupAt,
  composeDateTimeLocalValue,
  formatDateTimePickerDisplay,
  hour12ToHour24,
  hour24ToHour12,
  newYearEveDateTimeLocal,
  formatUtcToLocalDate,
  formatUtcToLocalDateTime,
  formatUtcToLocalTime,
  localDateAndTimeToUtcIso,
  localDateFromDateTimeInput,
  localDateTimeInputToUtcIso,
  migrateStoredOrder,
  parseDateTimeLocalValue,
  resolvePickupAt,
  utcIsoToLocalDateTimeInput,
} from "../src/utils/date.ts";
import { formatReceiptId } from "../src/utils/receipt.ts";
import { t } from "../src/utils/i18n.ts";

test("local DateTimePicker values convert to UTC ISO strings ending in Z", () => {
  const local = "2026-12-28T11:30";
  const utc = localDateTimeInputToUtcIso(local);

  assert.equal(utc, "2026-12-28T03:30:00.000Z");
  assert.equal(utc.endsWith("Z"), true);
  assert.match(utc, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
});

test("UTC ISO values convert back to the local DateTimePicker timezone", () => {
  const local = "2026-12-28T11:30";
  const utc = localDateTimeInputToUtcIso(local);

  assert.equal(utcIsoToLocalDateTimeInput(utc), local);
  assert.equal(formatUtcToLocalDate(utc), "2026-12-28");
  assert.equal(formatUtcToLocalTime(utc), "11:30");
  assert.equal(formatUtcToLocalDateTime(utc), "2026-12-28 11:30");
});

test("legacy local pickup date and time migrate to UTC pickup_at", () => {
  const pickup_at = localDateAndTimeToUtcIso("2026-12-28", "07:15");
  const migrated = migrateStoredOrder({
    id: "ord_legacy",
    receipt_id: "O100000-20261228",
    pickup_date: "2026-12-28",
    pickup_time: "07:15:00",
  });

  assert.equal(migrated.pickup_at, pickup_at);
  assert.equal("pickup_date" in migrated, false);
  assert.equal("pickup_time" in migrated, false);
  assert.equal(resolvePickupAt({ pickup_at }), pickup_at);
  assert.equal(utcIsoToLocalDateTimeInput(migrated.pickup_at), "2026-12-28T07:15");
});

test("existing UTC pickup_at values are preserved during migration", () => {
  const pickup_at = "2026-12-28T03:30:00.000Z";
  const migrated = migrateStoredOrder({
    id: "ord_utc",
    pickup_at,
    pickup_date: "2026-12-28",
    pickup_time: "11:30",
  });

  assert.equal(migrated.pickup_at, pickup_at);
  assert.equal(comparePickupAt("2026-12-28T03:30:00.000Z", "2026-12-28T04:00:00.000Z") < 0, true);
});

test("receipt ids keep the local pickup calendar date", () => {
  const local = "2026-12-28T07:00";
  const utc = localDateTimeInputToUtcIso(local);
  assert.equal(formatReceiptId(100000, localDateFromDateTimeInput(local)), "O100000-20261228");
  assert.equal(formatUtcToLocalDate(utc), "2026-12-28");
});

test("custom DateTimePicker values stay in the local YYYY-MM-DDTHH:mm contract", () => {
  const composed = composeDateTimeLocalValue(2026, 12, 29, "09", "05");
  assert.equal(composed, "2026-12-29T09:05");
  assert.deepEqual(parseDateTimeLocalValue(composed), {
    year: 2026,
    month: 12,
    day: 29,
    hour: "09",
    minute: "05",
  });
  assert.equal(localDateTimeInputToUtcIso(composed).endsWith("Z"), true);
  assert.match(formatDateTimePickerDisplay(composed, "en"), /2026/);
  assert.match(formatDateTimePickerDisplay(composed, "en"), /AM|PM/);
  assert.match(formatDateTimePickerDisplay("2026-12-29T21:05", "en"), /PM/);
  assert.match(formatDateTimePickerDisplay(composed, "zh"), /上午|下午/);
  assert.equal(formatDateTimePickerDisplay("", "en"), "");
  assert.deepEqual(hour24ToHour12("00"), { hour12: "12", period: "AM" });
  assert.deepEqual(hour24ToHour12("09"), { hour12: "9", period: "AM" });
  assert.deepEqual(hour24ToHour12("12"), { hour12: "12", period: "PM" });
  assert.deepEqual(hour24ToHour12("21"), { hour12: "9", period: "PM" });
  assert.equal(hour12ToHour24("12", "AM"), "00");
  assert.equal(hour12ToHour24("9", "AM"), "09");
  assert.equal(hour12ToHour24("12", "PM"), "12");
  assert.equal(hour12ToHour24("9", "PM"), "21");
  assert.match(newYearEveDateTimeLocal(new Date("2026-12-29T13:30:00+08:00")), /^2027-02-05T\d{2}:\d{2}$/);
});

test("datetime clear action uses a neutral not-yet label", () => {
  assert.equal(t("zh", "datetime.clear"), "暂无");
  assert.equal(t("en", "datetime.clear"), "Not yet");
});

test("calendar month cells pad the selected week start", () => {
  const sundayStart = calendarMonthCells(2026, 12, 0);
  const mondayStart = calendarMonthCells(2026, 12, 1);
  assert.equal(sundayStart.length % 7, 0);
  assert.equal(mondayStart.length % 7, 0);
  assert.equal(sundayStart.filter(Boolean).length, 31);
  assert.equal(mondayStart[0], null);
});
