import { withTransaction } from "../../../utils-services/src/db/transaction.js";
import {
  bilingualNames,
  httpError,
  optionalText,
  parseBoolean,
  parseId,
  parseMoney,
  parseNonNegativeInt,
} from "../../../utils-services/src/http.js";
import { optionalImage } from "../../../utils-services/src/image.js";
import { parseWeightKg, parseWeightUnit, stripWeightSuffix } from "../../../utils-services/src/weight.js";
import * as menuModel from "../models/menuModel.js";
import { serializeCategory, serializeItem, serializeOption } from "../serialize.js";

function optionMap(links) {
  const map = new Map();
  for (const link of links) {
    const itemId = String(link.menu_item_id);
    const current = map.get(itemId) ?? [];
    current.push(String(link.menu_option_id));
    map.set(itemId, current);
  }
  return map;
}

async function writeAudit(audit, meta, action, entityType, entityId, beforeData, afterData) {
  await audit.write({
    ...meta,
    action,
    entityType,
    entityId: entityId == null ? null : String(entityId),
    beforeData,
    afterData,
  });
}

function parseOptionIds(value) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw httpError(400, "option_ids must be an array");
  }
  return [...new Set(value.map((id) => parseId(id, "option id")))];
}

async function assertOptionsExist(db, companyId, optionIds) {
  for (const optionId of optionIds) {
    if (!(await menuModel.optionExists(db, optionId, companyId))) {
      throw httpError(400, `Unknown optional request ${optionId}`);
    }
  }
}

function resolveWeight(body, currentEnabled = false, currentWeight = null, currentUnit = "kg") {
  const enabled = body.weights_enabled === undefined ? currentEnabled : parseBoolean(body.weights_enabled, currentEnabled);
  if (!enabled) {
    return { enabled: false, weight_kg: null, weight_unit: null };
  }
  const raw =
    body.weight_kg !== undefined
      ? body.weight_kg
      : Array.isArray(body.weight_options) && body.weight_options[0]
        ? body.weight_options[0].weight_kg
        : currentWeight;
  return {
    enabled: true,
    weight_kg: parseWeightKg(raw, "weight_kg"),
    weight_unit: parseWeightUnit(body.weight_unit, currentUnit || "kg"),
  };
}

function stripNames(names, weightKg, unit) {
  return {
    name: stripWeightSuffix(names.name, weightKg, unit) || names.name,
    name_en: names.name_en ? stripWeightSuffix(names.name_en, weightKg, unit) || names.name_en : names.name_en,
    name_zh: names.name_zh ? stripWeightSuffix(names.name_zh, weightKg, unit) || names.name_zh : names.name_zh,
  };
}

export const DEMO_MENU_CREATE_LIMIT = 10;

function assertDemoMenuCreateLimit(isDemo, count, label) {
  if (!isDemo) return;
  if (Number(count) >= DEMO_MENU_CREATE_LIMIT) {
    throw httpError(403, `Demo accounts can create up to ${DEMO_MENU_CREATE_LIMIT} ${label}.`);
  }
}

export function createMenuService(db, auditLogService) {
  return {
    async listMenu(companyId) {
      const [categories, items, options, links] = await Promise.all([
        menuModel.listCategories(db, companyId),
        menuModel.listItems(db, companyId),
        menuModel.listOptions(db, companyId),
        menuModel.listItemOptionLinks(db, companyId),
      ]);
      const optionsByItem = optionMap(links);
      return {
        categories: categories.map(serializeCategory),
        items: items.map((item) => serializeItem(item, optionsByItem.get(String(item.id)) ?? [])),
        options: options.map(serializeOption),
      };
    },

    async createCategory(companyId, body, meta, isDemo = false) {
      const names = bilingualNames(body);
      assertDemoMenuCreateLimit(isDemo, await menuModel.countCategories(db, companyId), "categories");
      const sortOrder =
        body.sort_order === undefined || body.sort_order === null || body.sort_order === ""
          ? await menuModel.nextCategorySortOrder(db, companyId)
          : parseNonNegativeInt(body.sort_order, "sort_order");
      const row = await menuModel.insertCategory(db, companyId, {
        ...names,
        sort_order: sortOrder,
        is_active: parseBoolean(body.is_active, true),
      });
      const serialized = serializeCategory(row);
      await writeAudit(auditLogService, meta, "CREATE", "menu_category", row.id, null, serialized);
      return serialized;
    },

    async updateCategory(companyId, id, body, meta) {
      const categoryId = parseId(id, "category id");
      const current = await menuModel.getCategory(db, categoryId, companyId);
      if (!current) throw httpError(404, "Category not found");
      const names = bilingualNames({ ...current, ...body, name_en: body.name_en ?? current.name_en, name_zh: body.name_zh ?? current.name_zh });
      const row = await menuModel.updateCategory(db, categoryId, companyId, {
        ...names,
        sort_order:
          body.sort_order === undefined ? current.sort_order : parseNonNegativeInt(body.sort_order, "sort_order"),
        is_active: parseBoolean(body.is_active, current.is_active),
      });
      const serialized = serializeCategory(row);
      await writeAudit(
        auditLogService,
        meta,
        "UPDATE",
        "menu_category",
        categoryId,
        serializeCategory(current),
        serialized,
      );
      return serialized;
    },

    async reorderCategories(companyId, body, meta) {
      const ids = body?.ids;
      if (!Array.isArray(ids) || ids.length === 0) {
        throw httpError(400, "ids must be a non-empty array of category ids");
      }
      const parsedIds = ids.map((id) => parseId(id, "category id"));
      if (new Set(parsedIds).size !== parsedIds.length) {
        throw httpError(400, "ids must be unique");
      }
      const current = await menuModel.listCategories(db, companyId);
      const currentIds = current.map((row) => String(row.id));
      if (parsedIds.length !== currentIds.length || parsedIds.some((id) => !currentIds.includes(id))) {
        throw httpError(400, "ids must include every category for this company");
      }
      const before = current.map(serializeCategory);
      const updated = await withTransaction(db, async (client) => {
        const rows = [];
        for (const [index, categoryId] of parsedIds.entries()) {
          const row = await menuModel.updateCategorySortOrder(client, categoryId, companyId, index + 1);
          if (!row) throw httpError(404, "Category not found");
          rows.push(row);
        }
        return rows;
      });
      const serialized = updated.map(serializeCategory);
      await writeAudit(
        auditLogService,
        meta,
        "UPDATE",
        "menu_category",
        companyId,
        { categories: before },
        { categories: serialized },
      );
      return { categories: serialized };
    },

    async deleteCategory(companyId, id, meta) {
      const categoryId = parseId(id, "category id");
      const current = await menuModel.getCategory(db, categoryId, companyId);
      if (!current) throw httpError(404, "Category not found");
      const itemCount = await menuModel.countItemsInCategory(db, categoryId, companyId);
      if (itemCount > 0) {
        throw httpError(
          409,
          `This category still has ${itemCount} dishes. Move or delete those dishes first.`,
        );
      }
      await menuModel.deleteCategory(db, categoryId, companyId);
      await writeAudit(
        auditLogService,
        meta,
        "DELETE",
        "menu_category",
        categoryId,
        serializeCategory(current),
        null,
      );
      return { ok: true };
    },

    async createItem(companyId, body, meta, isDemo = false) {
      const weight = resolveWeight(body, false, null, "kg");
      const names = stripNames(bilingualNames(body), weight.weight_kg, weight.weight_unit);
      const categoryId = parseId(body.category_id, "category id");
      if (!(await menuModel.getCategory(db, categoryId, companyId))) {
        throw httpError(400, "Category not found");
      }
      const optionIds = parseOptionIds(body.option_ids);
      assertDemoMenuCreateLimit(isDemo, await menuModel.countItems(db, companyId), "menu items");
      const created = await withTransaction(db, async (client) => {
        await assertOptionsExist(client, companyId, optionIds);
        const sortOrder =
          body.sort_order === undefined || body.sort_order === null || body.sort_order === ""
            ? await menuModel.nextItemSortOrder(client, companyId, categoryId)
            : parseNonNegativeInt(body.sort_order, "sort_order");
        const row = await menuModel.insertItem(client, companyId, {
          category_id: categoryId,
          ...names,
          description: optionalText(body.description),
          description_zh: optionalText(body.description_zh),
          price: parseMoney(body.price, "price"),
          image: optionalText(body.image),
          image_url: optionalImage(body.image_url, "image_url"),
          weights_enabled: weight.enabled,
          weight_kg: weight.weight_kg,
          weight_unit: weight.weight_unit,
          is_active: parseBoolean(body.is_active, true),
          sort_order: sortOrder,
        });
        await menuModel.replaceItemOptions(client, row.id, companyId, optionIds);
        return row;
      });
      const serialized = serializeItem(created, optionIds);
      await writeAudit(auditLogService, meta, "CREATE", "menu_item", created.id, null, serialized);
      return serialized;
    },

    async updateItem(companyId, id, body, meta) {
      const itemId = parseId(id, "item id");
      const current = await menuModel.getItem(db, itemId, companyId);
      if (!current) throw httpError(404, "Menu item not found");
      const currentOptionIds = await menuModel.listOptionIdsForItem(db, itemId, companyId);
      const weight = resolveWeight(body, Boolean(current.weights_enabled), current.weight_kg, current.weight_unit || "kg");
      const names = stripNames(
        bilingualNames({
          name_en: body.name_en ?? current.name_en,
          name_zh: body.name_zh ?? current.name_zh,
          name: body.name ?? current.name,
        }),
        weight.weight_kg,
        weight.weight_unit,
      );
      const categoryId = body.category_id === undefined ? String(current.category_id) : parseId(body.category_id, "category id");
      if (!(await menuModel.getCategory(db, categoryId, companyId))) {
        throw httpError(400, "Category not found");
      }
      const optionIds = body.option_ids === undefined ? currentOptionIds : parseOptionIds(body.option_ids);
      const updated = await withTransaction(db, async (client) => {
        await assertOptionsExist(client, companyId, optionIds);
        const categoryChanged = categoryId !== String(current.category_id);
        const sortOrder =
          body.sort_order !== undefined
            ? parseNonNegativeInt(body.sort_order, "sort_order")
            : categoryChanged
              ? await menuModel.nextItemSortOrder(client, companyId, categoryId)
              : Number(current.sort_order ?? 0);
        const row = await menuModel.updateItem(client, itemId, companyId, {
          category_id: categoryId,
          ...names,
          description: body.description === undefined ? current.description : optionalText(body.description),
          description_zh:
            body.description_zh === undefined ? current.description_zh : optionalText(body.description_zh),
          price: body.price === undefined ? Number(current.price) : parseMoney(body.price, "price"),
          image: body.image === undefined ? current.image : optionalText(body.image),
          image_url: body.image_url === undefined ? current.image_url : optionalImage(body.image_url, "image_url"),
          weights_enabled: weight.enabled,
          weight_kg: weight.weight_kg,
          weight_unit: weight.weight_unit,
          is_active: parseBoolean(body.is_active, current.is_active),
          sort_order: sortOrder,
        });
        await menuModel.replaceItemOptions(client, itemId, companyId, optionIds);
        return row;
      });
      const serialized = serializeItem(updated, optionIds);
      await writeAudit(
        auditLogService,
        meta,
        "UPDATE",
        "menu_item",
        itemId,
        serializeItem(current, currentOptionIds),
        serialized,
      );
      return serialized;
    },

    async reorderItems(companyId, body, meta) {
      const categoryId = parseId(body?.category_id, "category id");
      if (!(await menuModel.getCategory(db, categoryId, companyId))) {
        throw httpError(404, "Category not found");
      }
      const ids = body?.ids;
      if (!Array.isArray(ids) || ids.length === 0) {
        throw httpError(400, "ids must be a non-empty array of item ids");
      }
      const parsedIds = ids.map((id) => parseId(id, "item id"));
      if (new Set(parsedIds).size !== parsedIds.length) {
        throw httpError(400, "ids must be unique");
      }
      const currentIds = await menuModel.listItemIdsInCategory(db, companyId, categoryId);
      if (parsedIds.length !== currentIds.length || parsedIds.some((id) => !currentIds.includes(id))) {
        throw httpError(400, "ids must include every item in this category");
      }
      const before = [];
      for (const itemId of currentIds) {
        const row = await menuModel.getItem(db, itemId, companyId);
        if (row) before.push(serializeItem(row, await menuModel.listOptionIdsForItem(db, itemId, companyId)));
      }
      const updated = await withTransaction(db, async (client) => {
        const rows = [];
        for (const [index, itemId] of parsedIds.entries()) {
          const row = await menuModel.updateItemSortOrder(client, itemId, companyId, index + 1);
          if (!row) throw httpError(404, "Menu item not found");
          rows.push(row);
        }
        return rows;
      });
      const serialized = [];
      for (const row of updated) {
        serialized.push(serializeItem(row, await menuModel.listOptionIdsForItem(db, row.id, companyId)));
      }
      await writeAudit(
        auditLogService,
        meta,
        "UPDATE",
        "menu_item",
        categoryId,
        { items: before },
        { items: serialized },
      );
      return { items: serialized };
    },

    async deleteItem(companyId, id, meta) {
      const itemId = parseId(id, "item id");
      const current = await menuModel.getItem(db, itemId, companyId);
      if (!current) throw httpError(404, "Menu item not found");
      const optionIds = await menuModel.listOptionIdsForItem(db, itemId, companyId);
      await menuModel.deleteItem(db, itemId, companyId);
      await writeAudit(
        auditLogService,
        meta,
        "DELETE",
        "menu_item",
        itemId,
        serializeItem(current, optionIds),
        null,
      );
      return { ok: true };
    },

    async createOption(companyId, body, meta, isDemo = false) {
      const names = bilingualNames(body);
      assertDemoMenuCreateLimit(isDemo, await menuModel.countOptions(db, companyId), "optional requests");
      const row = await menuModel.insertOption(db, companyId, {
        ...names,
        is_active: parseBoolean(body.is_active, true),
      });
      const serialized = serializeOption(row);
      await writeAudit(auditLogService, meta, "CREATE", "menu_option", row.id, null, serialized);
      return serialized;
    },

    async updateOption(companyId, id, body, meta) {
      const optionId = parseId(id, "option id");
      const current = await menuModel.getOption(db, optionId, companyId);
      if (!current) throw httpError(404, "Optional request not found");
      const names = bilingualNames({
        name_en: body.name_en ?? current.name_en,
        name_zh: body.name_zh ?? current.name_zh,
        name: body.name ?? current.name,
      });
      const row = await menuModel.updateOption(db, optionId, companyId, {
        ...names,
        is_active: parseBoolean(body.is_active, current.is_active),
      });
      const serialized = serializeOption(row);
      await writeAudit(
        auditLogService,
        meta,
        "UPDATE",
        "menu_option",
        optionId,
        serializeOption(current),
        serialized,
      );
      return serialized;
    },

    async deleteOption(companyId, id, meta) {
      const optionId = parseId(id, "option id");
      const current = await menuModel.getOption(db, optionId, companyId);
      if (!current) throw httpError(404, "Optional request not found");
      await menuModel.deleteOption(db, optionId, companyId);
      await writeAudit(
        auditLogService,
        meta,
        "DELETE",
        "menu_option",
        optionId,
        serializeOption(current),
        null,
      );
      return { ok: true };
    },

    async replaceItemOptions(companyId, itemId, body, meta) {
      return this.updateItem(companyId, itemId, { option_ids: body.option_ids ?? body }, meta);
    },
  };
}
