import assert from "node:assert/strict";
import test from "node:test";
import {
  comparePickupAt,
  formatUtcToLocalDate,
  formatUtcToLocalDateTime,
  formatUtcToLocalTime,
  localDateAndTimeToUtcIso,
  localDateFromDateTimeInput,
  localDateTimeInputToUtcIso,
  migrateStoredOrder,
  resolvePickupAt,
  utcIsoToLocalDateTimeInput,
} from "../src/utils/date.ts";
import { formatReceiptId } from "../src/utils/receipt.ts";

test("local DateTimePicker values convert to UTC ISO strings ending in Z", () => {
  const local = "2026-12-28T11:30";
  const utc = localDateTimeInputToUtcIso(local);
  const expected = new Date(2026, 11, 28, 11, 30, 0, 0).toISOString();

  assert.equal(utc, expected);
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
