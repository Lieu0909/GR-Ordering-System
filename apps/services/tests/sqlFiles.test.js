import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createReadQuery } from "../utils-services/src/db/readQuery.js";

const servicesRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function sqlFiles(relativeDir) {
  const directory = path.join(servicesRoot, relativeDir);
  return (await readdir(directory)).filter((file) => file.endsWith(".sql")).sort();
}

test("domain services keep SQL in .sql files", async () => {
  const itemQueries = await sqlFiles("items-service/src/queries");
  const reportQueries = await sqlFiles("report-service/src/queries");
  const authQueries = await sqlFiles("auth-service/src/queries");
  const enquiryQueries = await sqlFiles("enquiry-service/src/queries");
  const utilQueries = await sqlFiles("utils-services/src/db/queries");

  assert.ok(itemQueries.includes("list_categories.sql"));
  assert.ok(itemQueries.includes("count_categories.sql"));
  assert.ok(itemQueries.includes("next_category_sort_order.sql"));
  assert.ok(itemQueries.includes("update_category_sort_order.sql"));
  assert.ok(itemQueries.includes("next_item_sort_order.sql"));
  assert.ok(itemQueries.includes("update_item_sort_order.sql"));
  assert.ok(itemQueries.includes("list_item_ids_in_category.sql"));
  assert.ok(itemQueries.includes("count_items.sql"));
  assert.ok(itemQueries.includes("count_company_orders.sql"));
  assert.ok(itemQueries.includes("count_options.sql"));
  assert.ok(itemQueries.includes("insert_order.sql"));
  assert.ok(itemQueries.includes("get_app_settings.sql"));
  assert.ok(reportQueries.includes("get_all_order_report.sql"));
  assert.ok(authQueries.includes("select_user_by_username.sql"));
  assert.ok(authQueries.includes("update_employee_is_demo.sql"));
  assert.ok(authQueries.includes("mark_inactive_companies.sql"));
  assert.ok(authQueries.includes("reset_employee_password.sql"));
  assert.ok(authQueries.includes("update_company_logo.sql"));
  assert.ok(authQueries.includes("count_super_admins.sql"));
  assert.ok(enquiryQueries.includes("insert_enquiry.sql"));
  assert.ok(utilQueries.includes("insert_audit_log.sql"));

  const readItemQuery = createReadQuery(path.join(servicesRoot, "items-service/src/queries"));
  const sql = await readItemQuery("list_categories.sql");
  assert.match(sql, /FROM menu_categories/);
  assert.match(sql, /ORDER BY/);
  assert.match(sql, /sort_order ASC/);
  const itemSql = await readItemQuery("list_items.sql");
  assert.match(itemSql, /i\.sort_order ASC/);
});
