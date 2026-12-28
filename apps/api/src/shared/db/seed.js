import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { SHOP_NAME } from "../../constants/index.js";
import { migrate } from "./migrate.js";
import { createPool } from "./pool.js";

dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config();

const CATEGORIES = [
  { name: "Chicken", sort_order: 1 },
  { name: "Wanton Mee", sort_order: 2 },
  { name: "Rice", sort_order: 3 },
  { name: "Drinks", sort_order: 4 },
];

const ITEMS = [
  { category: "Chicken", name: "Soy Sauce Chicken", price: "12.00" },
  { category: "Chicken", name: "White Cut Chicken", price: "12.00" },
  { category: "Chicken", name: "Roasted Chicken Quarter", price: "9.50" },
  { category: "Wanton Mee", name: "Wanton Mee (Dry)", price: "8.50" },
  { category: "Wanton Mee", name: "Wanton Mee (Soup)", price: "8.50" },
  { category: "Rice", name: "Chicken Rice", price: "7.50" },
  { category: "Rice", name: "Steamed Rice", price: "2.00" },
  { category: "Drinks", name: "Iced Lemon Tea", price: "3.00" },
  { category: "Drinks", name: "Hot Chinese Tea", price: "1.50" },
];

const OPTIONS = ["Less soy sauce", "No Onion", "Extra chili", "No spring onion"];

export async function seed(pool) {
  await migrate(pool);

  const existing = await pool.query("SELECT COUNT(*)::INT AS count FROM menu_categories");
  if (existing.rows[0].count > 0) {
    console.log(`Seed skipped: ${SHOP_NAME} menu already has data`);
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const categoryIds = {};
    for (const category of CATEGORIES) {
      const result = await client.query(
        `INSERT INTO menu_categories (name, sort_order)
         VALUES ($1, $2)
         RETURNING id`,
        [category.name, category.sort_order],
      );
      categoryIds[category.name] = result.rows[0].id;
    }

    for (const item of ITEMS) {
      await client.query(
        `INSERT INTO menu_items (category_id, name, price)
         VALUES ($1, $2, $3)`,
        [categoryIds[item.category], item.name, item.price],
      );
    }

    for (const option of OPTIONS) {
      await client.query("INSERT INTO menu_options (name) VALUES ($1)", [option]);
    }

    await client.query("COMMIT");
    console.log(`Seeded starter menu for ${SHOP_NAME}`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const pool = createPool();
  try {
    await seed(pool);
  } finally {
    await pool.end();
  }
}
