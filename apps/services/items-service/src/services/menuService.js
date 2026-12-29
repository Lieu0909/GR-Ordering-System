import { withTransaction } from "../../../utils-services/src/db/transaction.js";
import {
  bilingualNames,
  httpError,
  optionalText,
  parseBoolean,
  parseId,
  parseMoney,
} from "../../../utils-services/src/http.js";
import { parseWeightOptions } from "../../../utils-services/src/weight.js";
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

async function assertOptionsExist(db, optionIds) {
  for (const optionId of optionIds) {
    if (!(await menuModel.optionExists(db, optionId))) {
      throw httpError(400, `Unknown optional request ${optionId}`);
    }
  }
}

function weightMap(rows) {
  const map = new Map();
  for (const row of rows) {
    const itemId = String(row.menu_item_id);
    const current = map.get(itemId) ?? [];
    current.push(row);
    map.set(itemId, current);
  }
  return map;
}

function resolveWeights(body, currentEnabled = false, currentOptions = []) {
  const enabled = body.weights_enabled === undefined ? currentEnabled : parseBoolean(body.weights_enabled, currentEnabled);
  const options =
    body.weight_options === undefined
      ? currentOptions.map((option, index) => ({
          weight_kg: Number(option.weight_kg),
          price: Number(option.price),
          sort_order: index,
        }))
      : parseWeightOptions(body.weight_options, { required: enabled });
  if (enabled && options.length === 0) {
    throw httpError(400, "Add at least one weight option");
  }
  return { enabled, options: enabled ? options : options };
}

export function createMenuService(db, auditLogService) {
  return {
    async listMenu() {
      const [categories, items, options, links, weights] = await Promise.all([
        menuModel.listCategories(db),
        menuModel.listItems(db),
        menuModel.listOptions(db),
        menuModel.listItemOptionLinks(db),
        menuModel.listItemWeights(db),
      ]);
      const optionsByItem = optionMap(links);
      const weightsByItem = weightMap(weights);
      return {
        categories: categories.map(serializeCategory),
        items: items.map((item) =>
          serializeItem(item, optionsByItem.get(String(item.id)) ?? [], weightsByItem.get(String(item.id)) ?? []),
        ),
        options: options.map(serializeOption),
      };
    },

    async createCategory(body, meta) {
      const names = bilingualNames(body);
      const row = await menuModel.insertCategory(db, {
        ...names,
        sort_order: Number.parseInt(body.sort_order ?? 0, 10) || 0,
        is_active: parseBoolean(body.is_active, true),
      });
      const serialized = serializeCategory(row);
      await writeAudit(auditLogService, meta, "CREATE", "menu_category", row.id, null, serialized);
      return serialized;
    },

    async updateCategory(id, body, meta) {
      const categoryId = parseId(id, "category id");
      const current = await menuModel.getCategory(db, categoryId);
      if (!current) throw httpError(404, "Category not found");
      const names = bilingualNames({ ...current, ...body, name_en: body.name_en ?? current.name_en, name_zh: body.name_zh ?? current.name_zh });
      const row = await menuModel.updateCategory(db, categoryId, {
        ...names,
        sort_order: body.sort_order === undefined ? current.sort_order : Number.parseInt(body.sort_order, 10) || 0,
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

    async deleteCategory(id, meta) {
      const categoryId = parseId(id, "category id");
      const current = await menuModel.getCategory(db, categoryId);
      if (!current) throw httpError(404, "Category not found");
      const itemCount = await menuModel.countItemsInCategory(db, categoryId);
      if (itemCount > 0) {
        throw httpError(
          409,
          `This category still has ${itemCount} dishes. Move or delete those dishes first.`,
        );
      }
      await menuModel.deleteCategory(db, categoryId);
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

    async createItem(body, meta) {
      const names = bilingualNames(body);
      const categoryId = parseId(body.category_id, "category id");
      if (!(await menuModel.getCategory(db, categoryId))) {
        throw httpError(400, "Category not found");
      }
      const optionIds = parseOptionIds(body.option_ids);
      const weights = resolveWeights(body, false, []);
      const created = await withTransaction(db, async (client) => {
        await assertOptionsExist(client, optionIds);
        const row = await menuModel.insertItem(client, {
          category_id: categoryId,
          ...names,
          description: optionalText(body.description),
          description_zh: optionalText(body.description_zh),
          price: parseMoney(body.price, "price"),
          image: optionalText(body.image),
          image_url: optionalText(body.image_url),
          weights_enabled: weights.enabled,
          is_active: parseBoolean(body.is_active, true),
        });
        await menuModel.replaceItemOptions(client, row.id, optionIds);
        await menuModel.replaceItemWeights(client, row.id, weights.options);
        return row;
      });
      const serialized = serializeItem(created, optionIds, await menuModel.listWeightsForItem(db, created.id));
      await writeAudit(auditLogService, meta, "CREATE", "menu_item", created.id, null, serialized);
      return serialized;
    },

    async updateItem(id, body, meta) {
      const itemId = parseId(id, "item id");
      const current = await menuModel.getItem(db, itemId);
      if (!current) throw httpError(404, "Menu item not found");
      const currentOptionIds = await menuModel.listOptionIdsForItem(db, itemId);
      const currentWeights = await menuModel.listWeightsForItem(db, itemId);
      const names = bilingualNames({
        name_en: body.name_en ?? current.name_en,
        name_zh: body.name_zh ?? current.name_zh,
        name: body.name ?? current.name,
      });
      const categoryId = body.category_id === undefined ? String(current.category_id) : parseId(body.category_id, "category id");
      if (!(await menuModel.getCategory(db, categoryId))) {
        throw httpError(400, "Category not found");
      }
      const optionIds = body.option_ids === undefined ? currentOptionIds : parseOptionIds(body.option_ids);
      const weights = resolveWeights(body, Boolean(current.weights_enabled), currentWeights);
      const updated = await withTransaction(db, async (client) => {
        await assertOptionsExist(client, optionIds);
        const row = await menuModel.updateItem(client, itemId, {
          category_id: categoryId,
          ...names,
          description: body.description === undefined ? current.description : optionalText(body.description),
          description_zh:
            body.description_zh === undefined ? current.description_zh : optionalText(body.description_zh),
          price: body.price === undefined ? Number(current.price) : parseMoney(body.price, "price"),
          image: body.image === undefined ? current.image : optionalText(body.image),
          image_url: body.image_url === undefined ? current.image_url : optionalText(body.image_url),
          weights_enabled: weights.enabled,
          is_active: parseBoolean(body.is_active, current.is_active),
        });
        await menuModel.replaceItemOptions(client, itemId, optionIds);
        if (body.weight_options !== undefined || body.weights_enabled !== undefined) {
          await menuModel.replaceItemWeights(client, itemId, weights.options);
        }
        return row;
      });
      const serialized = serializeItem(updated, optionIds, await menuModel.listWeightsForItem(db, itemId));
      await writeAudit(
        auditLogService,
        meta,
        "UPDATE",
        "menu_item",
        itemId,
        serializeItem(current, currentOptionIds, currentWeights),
        serialized,
      );
      return serialized;
    },

    async deleteItem(id, meta) {
      const itemId = parseId(id, "item id");
      const current = await menuModel.getItem(db, itemId);
      if (!current) throw httpError(404, "Menu item not found");
      const optionIds = await menuModel.listOptionIdsForItem(db, itemId);
      const currentWeights = await menuModel.listWeightsForItem(db, itemId);
      await menuModel.deleteItem(db, itemId);
      await writeAudit(
        auditLogService,
        meta,
        "DELETE",
        "menu_item",
        itemId,
        serializeItem(current, optionIds, currentWeights),
        null,
      );
      return { ok: true };
    },

    async createOption(body, meta) {
      const names = bilingualNames(body);
      const row = await menuModel.insertOption(db, {
        ...names,
        is_active: parseBoolean(body.is_active, true),
      });
      const serialized = serializeOption(row);
      await writeAudit(auditLogService, meta, "CREATE", "menu_option", row.id, null, serialized);
      return serialized;
    },

    async updateOption(id, body, meta) {
      const optionId = parseId(id, "option id");
      const current = await menuModel.getOption(db, optionId);
      if (!current) throw httpError(404, "Optional request not found");
      const names = bilingualNames({
        name_en: body.name_en ?? current.name_en,
        name_zh: body.name_zh ?? current.name_zh,
        name: body.name ?? current.name,
      });
      const row = await menuModel.updateOption(db, optionId, {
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

    async deleteOption(id, meta) {
      const optionId = parseId(id, "option id");
      const current = await menuModel.getOption(db, optionId);
      if (!current) throw httpError(404, "Optional request not found");
      await menuModel.deleteOption(db, optionId);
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

    async replaceItemOptions(itemId, body, meta) {
      return this.updateItem(itemId, { option_ids: body.option_ids ?? body }, meta);
    },
  };
}
