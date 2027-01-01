"use client";

import { useMemo, useRef, useState } from "react";
import {
  createCategory,
  createMenu,
  createOption,
  deleteCategory,
  deleteMenu,
  deleteOption,
  reorderCategories,
  reorderMenuItems,
  updateCategory,
  updateMenu,
  updateOption,
} from "@/api/menu";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { ImageCropModal } from "@/components/common/ImageCropModal";
import { InlineEditField } from "@/components/common/InlineEditField";
import { PageTitle } from "@/components/common/PageTitle";
import { PaginationBar } from "@/components/common/PaginationBar";
import { SearchField } from "@/components/common/SearchField";
import { PageBody } from "@/components/layout/PageBody";
import { CategoriesModal } from "@/components/menu/CategoriesModal";
import { MenuItemModal, type MenuItemDraft } from "@/components/menu/MenuItemModal";
import { OptionalRequestsModal } from "@/components/menu/OptionalRequestsModal";
import { WeightField } from "@/components/menu/WeightField";
import { OptionalRequestsSelect } from "@/components/menu/OptionalRequestsSelect";
import { CommonConfirmationModal } from "@/components/modals/CommonConfirmationModal";
import { DishVisual } from "@/components/pos/DishVisual";
import { DEFAULT_PAGE_SIZE } from "@/constants";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import type { MenuCategory, MenuItem, MenuOption } from "@/types";
import {
  parseMenuSequence,
  sortCategoriesBySequence,
  sortMenuItemsBySequence,
  sortMenuItemsForListing,
} from "@/utils/categorySequence";
import {
  assertImageFile,
  DISH_IMAGE_ASPECT,
  friendlyImageError,
  IMAGE_ACCEPT,
} from "@/utils/image";
import { DEMO_MENU_CREATE_LIMIT, isDemoCreateLimitReached } from "@/utils/demoSession";
import { chineseName, englishName, getDisplayName, hasAtLeastOneName } from "@/utils/menu";
import { formatMoney, parseMoney } from "@/utils/money";
import { paginate } from "@/utils/pagination";
import { formatWeightSuffix, itemNameWithWeight, stripWeightSuffix } from "@/utils/weight";

type PendingDelete =
  | { type: "item"; id: string }
  | { type: "category"; category: MenuCategory }
  | { type: "option"; option: MenuOption }
  | null;

export function MenuSetupPage() {
  const { categories, items, options, locale, refreshMenu, translate, setNotice } = useApp();
  const { user } = useAuth();
  const demoItemLimitReached = isDemoCreateLimitReached(user, items.length);
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [pending, setPending] = useState<PendingDelete>(null);
  const [page, setPage] = useState(1);
  const pageSize = DEFAULT_PAGE_SIZE;
  const uploadItemId = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState("");

  const sortedCategories = useMemo(
    () => sortCategoriesBySequence(categories, locale),
    [categories, locale],
  );

  const itemCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of items) counts[item.category_id] = (counts[item.category_id] ?? 0) + 1;
    return counts;
  }, [items]);

  const visibleItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (categoryId !== "all" && item.category_id !== categoryId) return false;
      const haystack = `${englishName(item)} ${chineseName(item)}`.toLowerCase();
      return haystack.includes(query.trim().toLowerCase());
    });
    return sortMenuItemsForListing(filtered, categories, locale);
  }, [items, categories, categoryId, query, locale]);

  const paged = paginate(visibleItems, page, pageSize);

  async function afterSave(message = translate("toast.savedSuccessfully")) {
    await refreshMenu();
    setNotice({ tone: "success", message });
  }

  async function withMenuError(work: () => Promise<void>) {
    try {
      await work();
    } catch (error) {
      setNotice({ tone: "error", message: friendlyImageError(error, translate, "Request failed") });
      throw error;
    }
  }

  async function saveItem(draft: MenuItemDraft) {
    const payload = {
      name: draft.name_en || draft.name_zh,
      name_en: draft.name_en,
      name_zh: draft.name_zh,
      category_id: draft.category_id || categories[0]?.id || "",
      description: draft.name_en || draft.name_zh,
      description_zh: draft.name_zh || draft.name_en,
      price: Number.parseFloat(draft.price) || 0,
      image: draft.image || "",
      image_url: draft.image_url,
      option_ids: draft.option_ids,
      weights_enabled: draft.weights_enabled,
      weight_kg: draft.weights_enabled ? Number(draft.weight_kg) : null,
      weight_unit: draft.weights_enabled ? draft.weight_unit : null,
      is_active: true,
      ...(draft.sort_order.trim() ? { sort_order: Number(draft.sort_order) } : {}),
    };
    if (draft.sort_order.trim() && parseMenuSequence(draft.sort_order) === null) {
      setNotice({ tone: "error", message: translate("menu.needSequence") });
      return;
    }
    if (demoItemLimitReached) {
      setNotice({ tone: "error", message: translate("menu.demoItemLimit", { count: DEMO_MENU_CREATE_LIMIT }) });
      return;
    }
    await withMenuError(async () => {
      await createMenu(payload);
      setItemModalOpen(false);
      await afterSave();
    });
  }

  async function patchItem(item: MenuItem, patch: Partial<MenuItem>) {
    const nameEn = patch.name_en ?? englishName(item);
    const nameZh = patch.name_zh ?? chineseName(item);
    await withMenuError(async () => {
      await updateMenu(item.id, {
        name: nameEn || nameZh,
        name_en: nameEn,
        name_zh: nameZh,
        category_id: patch.category_id ?? item.category_id,
        description: nameEn || item.description,
        description_zh: nameZh || item.description_zh,
        price: patch.price ?? item.price,
        image: patch.image ?? item.image,
        image_url: patch.image_url ?? item.image_url,
        option_ids: patch.option_ids ?? item.option_ids,
        weights_enabled: patch.weights_enabled ?? item.weights_enabled,
        weight_kg: patch.weight_kg === undefined ? item.weight_kg : patch.weight_kg,
        weight_unit: patch.weight_unit === undefined ? item.weight_unit : patch.weight_unit,
        is_active: item.is_active,
        ...(patch.category_id && patch.category_id !== item.category_id && patch.sort_order === undefined
          ? {}
          : { sort_order: patch.sort_order ?? item.sort_order }),
      });
      await afterSave();
    });
  }

  async function saveEnglishName(item: MenuItem, next: string) {
    const name = stripWeightSuffix(next, item.weights_enabled ? item.weight_kg : null, item.weight_unit);
    if (!hasAtLeastOneName(name, chineseName(item))) {
      setNotice({ tone: "error", message: translate("menu.needNames") });
      return;
    }
    await patchItem(item, { name_en: name });
  }

  async function saveChineseName(item: MenuItem, next: string) {
    const name = stripWeightSuffix(next, item.weights_enabled ? item.weight_kg : null, item.weight_unit);
    if (!hasAtLeastOneName(englishName(item), name)) {
      setNotice({ tone: "error", message: translate("menu.needNames") });
      return;
    }
    await patchItem(item, { name_zh: name });
  }

  async function saveWeight(
    item: MenuItem,
    enabled: boolean,
    rawWeight: string,
    unit: "kg" | "只" = item.weight_unit === "只" ? "只" : "kg",
  ) {
    if (!enabled) {
      await patchItem(item, { weights_enabled: false, weight_kg: null, weight_unit: null });
      return;
    }
    const weightKg = Number(rawWeight);
    if (!Number.isFinite(weightKg) || weightKg <= 0) {
      setNotice({ tone: "error", message: translate("menu.needWeights") });
      return;
    }
    await patchItem(item, { weights_enabled: true, weight_kg: weightKg, weight_unit: unit });
  }

  async function saveSequence(item: MenuItem, next: string) {
    const sortOrder = parseMenuSequence(next);
    if (sortOrder === null) {
      setNotice({ tone: "error", message: translate("menu.needSequence") });
      return;
    }
    await patchItem(item, { sort_order: sortOrder });
  }

  async function moveItem(item: MenuItem, direction: -1 | 1) {
    const categoryItems = sortMenuItemsBySequence(
      items.filter((entry) => entry.category_id === item.category_id),
      locale,
    );
    const index = categoryItems.findIndex((entry) => entry.id === item.id);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= categoryItems.length) return;
    const ids = categoryItems.map((entry) => entry.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(nextIndex, 0, moved);
    await withMenuError(async () => {
      await reorderMenuItems(item.category_id, ids);
      await afterSave();
    });
  }

  function itemMoveState(item: MenuItem) {
    const categoryItems = sortMenuItemsBySequence(
      items.filter((entry) => entry.category_id === item.category_id),
      locale,
    );
    const index = categoryItems.findIndex((entry) => entry.id === item.id);
    return { canMoveUp: index > 0, canMoveDown: index >= 0 && index < categoryItems.length - 1 };
  }

  async function savePrice(item: MenuItem, next: string) {
    const price = parseMoney(next);
    if (price === null || price < 0) {
      setNotice({ tone: "error", message: translate("menu.needPrice") });
      return;
    }
    await patchItem(item, { price });
  }

  function applyImage(file: File | undefined) {
    if (!file) return;
    try {
      assertImageFile(file);
      setCropSrc((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(file);
      });
    } catch (error) {
      setNotice({
        tone: "error",
        message: friendlyImageError(error, translate, translate("image.processFailed")),
      });
    }
  }

  function closeCrop() {
    setCropSrc((current) => {
      if (current) URL.revokeObjectURL(current);
      return "";
    });
  }

  const deleteBody =
    pending?.type === "category" && (itemCountByCategory[pending.category.id] ?? 0) > 0
      ? translate("menu.deleteCategoryWithItems", { count: itemCountByCategory[pending.category.id] ?? 0 })
      : translate("modal.deleteBody");

  const emptyMessage =
    categories.length === 0
      ? translate("menu.emptyStart")
      : items.length === 0
        ? translate("menu.emptyItemsStart")
        : translate("menu.emptyItems");

  return (
    <PageBody>
      <section className={`panel menu-listing-panel ${visibleItems.length === 0 ? "is-empty" : ""}`}>
        <div className="page-heading menu-listing-heading">
          <PageTitle>{translate("menu.foodListing")}</PageTitle>
          <div className="heading-actions">
            <ButtonSecondary type="button" onClick={() => setCategoriesOpen(true)}>
              {translate("menu.categoriesButton")}
            </ButtonSecondary>
            <ButtonSecondary type="button" onClick={() => setOptionsOpen(true)}>
              {translate("menu.optionalRequests")}
            </ButtonSecondary>
            <button
              className="add-icon-btn"
              type="button"
              aria-label={translate("menu.createItem")}
              onClick={() => {
                if (demoItemLimitReached) {
                  setNotice({
                    tone: "error",
                    message: translate("menu.demoItemLimit", { count: DEMO_MENU_CREATE_LIMIT }),
                  });
                  return;
                }
                setItemModalOpen(true);
              }}
            >
              +
            </button>
          </div>
        </div>

        <div className="menu-toolbar">
          <SearchField
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
            placeholder={translate("menu.searchItems")}
          />
          <select
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setPage(1);
            }}
            aria-label={translate("menu.category")}
          >
            <option value="all">{translate("menu.allCategories")}</option>
            {sortedCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {getDisplayName(category, locale)}
              </option>
            ))}
          </select>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          hidden
          onChange={(event) => {
            applyImage(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        <div className="table-wrap desktop-only">
          <table className="food-listing-table">
            <thead>
              <tr>
                <th>{translate("menu.sequence")}</th>
                <th>{translate("menu.picture")}</th>
                <th>{translate("menu.englishName")}</th>
                <th>{translate("menu.chineseName")}</th>
                <th>{translate("menu.category")}</th>
                <th>{translate("menu.price")}</th>
                <th>{translate("menu.optionalRequests")}</th>
                <th>{translate("menu.weightSize")}</th>
                <th>{translate("listing.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {paged.rows.map((item) => {
                const move = itemMoveState(item);
                return (
                <tr key={item.id}>
                  <td>
                    <div className="item-sequence-cell">
                      <InlineEditField
                        value={String(item.sort_order ?? 0)}
                        ariaLabel={translate("menu.sequence")}
                        inputMode="decimal"
                        onSave={(next) => saveSequence(item, next)}
                      />
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label={translate("menu.moveItemUp")}
                        disabled={!move.canMoveUp}
                        onClick={() => void moveItem(item, -1)}
                      >
                        ↑
                      </button>
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label={translate("menu.moveItemDown")}
                        disabled={!move.canMoveDown}
                        onClick={() => void moveItem(item, 1)}
                      >
                        ↓
                      </button>
                    </div>
                  </td>
                  <td>
                    <button
                      className="food-thumb food-thumb-upload"
                      type="button"
                      aria-label={translate("menu.uploadPicture")}
                      onClick={() => {
                        uploadItemId.current = item.id;
                        fileInputRef.current?.click();
                      }}
                    >
                      <DishVisual
                        image={item.image}
                        imageUrl={item.image_url}
                        label={itemNameWithWeight(getDisplayName(item, locale), item.weights_enabled ? item.weight_kg : null, item.weight_unit, locale)}
                      />
                    </button>
                  </td>
                  <td>
                    <InlineEditField
                      value={englishName(item)}
                      displayValue={
                        englishName(item)
                          ? itemNameWithWeight(englishName(item), item.weights_enabled ? item.weight_kg : null, item.weight_unit, locale)
                          : ""
                      }
                      suffix={item.weights_enabled ? formatWeightSuffix(item.weight_kg, item.weight_unit, locale) : ""}
                      ariaLabel={translate("menu.englishName")}
                      onSave={(next) => saveEnglishName(item, next)}
                    />
                  </td>
                  <td>
                    <InlineEditField
                      value={chineseName(item)}
                      displayValue={
                        chineseName(item)
                          ? itemNameWithWeight(chineseName(item), item.weights_enabled ? item.weight_kg : null, item.weight_unit, locale)
                          : ""
                      }
                      suffix={item.weights_enabled ? formatWeightSuffix(item.weight_kg, item.weight_unit, locale) : ""}
                      ariaLabel={translate("menu.chineseName")}
                      onSave={(next) => saveChineseName(item, next)}
                    />
                  </td>
                  <td>
                    <select
                      className="inline-edit-input"
                      value={item.category_id}
                      aria-label={translate("menu.category")}
                      onChange={(event) => void patchItem(item, { category_id: event.target.value })}
                    >
                      {sortedCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {getDisplayName(category, locale)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <InlineEditField
                      value={item.price.toFixed(2)}
                      displayValue={formatMoney(item.price)}
                      ariaLabel={translate("menu.price")}
                      inputMode="decimal"
                      onSave={(next) => savePrice(item, next)}
                    />
                  </td>
                  <td>
                    <OptionalRequestsSelect
                      compact
                      options={options}
                      value={item.option_ids ?? []}
                      onChange={(option_ids) => void patchItem(item, { option_ids })}
                    />
                  </td>
                  <td>
                    <WeightField
                      compact
                      enabled={Boolean(item.weights_enabled)}
                      weightKg={item.weight_kg == null ? "" : String(item.weight_kg)}
                      unit={item.weight_unit === "只" ? "只" : "kg"}
                      onEnabled={(enabled) => {
                        if (!enabled) void saveWeight(item, false, "");
                      }}
                      onChange={(weightKg) => void saveWeight(item, true, weightKg)}
                      onUnitChange={(unit) => void saveWeight(item, true, item.weight_kg == null ? "" : String(item.weight_kg), unit)}
                    />
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="icon-btn danger"
                        type="button"
                        aria-label={translate("listing.delete")}
                        onClick={() => setPending({ type: "item", id: item.id })}
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
          {visibleItems.length === 0 ? <div className="empty-state">{emptyMessage}</div> : null}
        </div>
        <div className="stack-cards mobile-only">
          {paged.rows.map((item) => {
            const move = itemMoveState(item);
            return (
            <article key={item.id} className="stack-card menu-item-card">
              <div className="item-sequence-cell">
                <span>{translate("menu.sequence")}</span>
                <InlineEditField
                  value={String(item.sort_order ?? 0)}
                  ariaLabel={translate("menu.sequence")}
                  inputMode="decimal"
                  onSave={(next) => saveSequence(item, next)}
                />
                <button
                  className="icon-btn"
                  type="button"
                  aria-label={translate("menu.moveItemUp")}
                  disabled={!move.canMoveUp}
                  onClick={() => void moveItem(item, -1)}
                >
                  ↑
                </button>
                <button
                  className="icon-btn"
                  type="button"
                  aria-label={translate("menu.moveItemDown")}
                  disabled={!move.canMoveDown}
                  onClick={() => void moveItem(item, 1)}
                >
                  ↓
                </button>
              </div>
              <div className="menu-item-card-top">
                <button
                  className="food-thumb food-thumb-upload"
                  type="button"
                  aria-label={translate("menu.uploadPicture")}
                  onClick={() => {
                    uploadItemId.current = item.id;
                    fileInputRef.current?.click();
                  }}
                >
                  <DishVisual
                    image={item.image}
                    imageUrl={item.image_url}
                    label={itemNameWithWeight(getDisplayName(item, locale), item.weights_enabled ? item.weight_kg : null, item.weight_unit, locale)}
                  />
                </button>
                <div className="menu-item-card-fields">
                  <label>
                    {translate("menu.englishName")}
                    <InlineEditField
                      value={englishName(item)}
                      displayValue={
                        englishName(item)
                          ? itemNameWithWeight(englishName(item), item.weights_enabled ? item.weight_kg : null, item.weight_unit, locale)
                          : ""
                      }
                      suffix={item.weights_enabled ? formatWeightSuffix(item.weight_kg, item.weight_unit, locale) : ""}
                      ariaLabel={translate("menu.englishName")}
                      onSave={(next) => saveEnglishName(item, next)}
                    />
                  </label>
                  <label>
                    {translate("menu.chineseName")}
                    <InlineEditField
                      value={chineseName(item)}
                      displayValue={
                        chineseName(item)
                          ? itemNameWithWeight(chineseName(item), item.weights_enabled ? item.weight_kg : null, item.weight_unit, locale)
                          : ""
                      }
                      suffix={item.weights_enabled ? formatWeightSuffix(item.weight_kg, item.weight_unit, locale) : ""}
                      ariaLabel={translate("menu.chineseName")}
                      onSave={(next) => saveChineseName(item, next)}
                    />
                  </label>
                </div>
              </div>
              <label>
                {translate("menu.category")}
                <select
                  className="inline-edit-input"
                  value={item.category_id}
                  aria-label={translate("menu.category")}
                  onChange={(event) => void patchItem(item, { category_id: event.target.value })}
                >
                  {sortedCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {getDisplayName(category, locale)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {translate("menu.price")}
                <InlineEditField
                  value={item.price.toFixed(2)}
                  displayValue={formatMoney(item.price)}
                  ariaLabel={translate("menu.price")}
                  inputMode="decimal"
                  onSave={(next) => savePrice(item, next)}
                />
              </label>
              <label>
                {translate("menu.optionalRequests")}
                <OptionalRequestsSelect
                  compact
                  options={options}
                  value={item.option_ids ?? []}
                  onChange={(option_ids) => void patchItem(item, { option_ids })}
                />
              </label>
              <label>
                {translate("menu.weightSize")}
                <WeightField
                  compact
                  enabled={Boolean(item.weights_enabled)}
                  weightKg={item.weight_kg == null ? "" : String(item.weight_kg)}
                  unit={item.weight_unit === "只" ? "只" : "kg"}
                  onEnabled={(enabled) => {
                    if (!enabled) void saveWeight(item, false, "");
                  }}
                  onChange={(weightKg) => void saveWeight(item, true, weightKg)}
                  onUnitChange={(unit) => void saveWeight(item, true, item.weight_kg == null ? "" : String(item.weight_kg), unit)}
                />
              </label>
              <div className="row-actions">
                <button
                  className="icon-btn danger"
                  type="button"
                  aria-label={translate("listing.delete")}
                  onClick={() => setPending({ type: "item", id: item.id })}
                >
                  ×
                </button>
              </div>
            </article>
            );
          })}
          {visibleItems.length === 0 ? <div className="empty-state">{emptyMessage}</div> : null}
        </div>
        <PaginationBar page={paged.page} pageSize={paged.page_size} total={paged.total} onPageChange={setPage} />
      </section>

      <MenuItemModal
        open={itemModalOpen}
        item={null}
        categories={sortedCategories}
        options={options}
        onClose={() => setItemModalOpen(false)}
        onSave={saveItem}
      />
      <CategoriesModal
        open={categoriesOpen}
        categories={categories}
        onClose={() => setCategoriesOpen(false)}
        onSave={async (id, draft) => {
          await withMenuError(async () => {
            await updateCategory(id, {
              name: draft.name_en || draft.name_zh,
              name_en: draft.name_en,
              name_zh: draft.name_zh,
              sort_order: draft.sort_order,
            });
            await refreshMenu();
          });
        }}
        onCreate={async (draft) => {
          if (isDemoCreateLimitReached(user, categories.length)) {
            throw new Error(translate("menu.demoCategoryLimit", { count: DEMO_MENU_CREATE_LIMIT }));
          }
          await withMenuError(async () => {
            await createCategory({
              name: draft.name_en || draft.name_zh,
              name_en: draft.name_en,
              name_zh: draft.name_zh,
              ...(draft.sort_order === undefined ? {} : { sort_order: draft.sort_order }),
              is_active: true,
            });
            await refreshMenu();
          });
        }}
        onReorder={async (ids) => {
          await withMenuError(async () => {
            await reorderCategories(ids);
            await refreshMenu();
          });
        }}
        onDelete={(category) => setPending({ type: "category", category })}
      />
      <OptionalRequestsModal
        open={optionsOpen}
        options={options}
        onClose={() => setOptionsOpen(false)}
        onSave={async (id, draft) => {
          await withMenuError(async () => {
            await updateOption(id, {
              name: draft.name_en || draft.name_zh,
              name_en: draft.name_en,
              name_zh: draft.name_zh,
            });
            await refreshMenu();
          });
        }}
        onCreate={async (draft) => {
          if (isDemoCreateLimitReached(user, options.length)) {
            throw new Error(translate("menu.demoOptionLimit", { count: DEMO_MENU_CREATE_LIMIT }));
          }
          await withMenuError(async () => {
            await createOption({
              name: draft.name_en || draft.name_zh,
              name_en: draft.name_en,
              name_zh: draft.name_zh,
              is_active: true,
            });
            await refreshMenu();
          });
        }}
        onDelete={(option) => setPending({ type: "option", option })}
      />
      <CommonConfirmationModal
        open={Boolean(pending)}
        title={translate("modal.deleteTitle")}
        body={deleteBody}
        confirmLabel={translate("menu.delete")}
        confirmVariant="danger"
        onConfirm={async () => {
          if (!pending) return;
          try {
            if (pending.type === "category") await deleteCategory(pending.category.id);
            if (pending.type === "item") await deleteMenu(pending.id);
            if (pending.type === "option") await deleteOption(pending.option.id);
            setPending(null);
            await afterSave(translate("toast.menuDeleted"));
          } catch (error) {
            setNotice({ tone: "error", message: error instanceof Error ? error.message : "Delete failed" });
          }
        }}
        onClose={() => setPending(null)}
      />
      <ImageCropModal
        open={Boolean(cropSrc)}
        imageSrc={cropSrc}
        aspect={DISH_IMAGE_ASPECT}
        translate={translate}
        onCancel={closeCrop}
        onConfirm={(imageUrl) => {
          const itemId = uploadItemId.current;
          const item = items.find((entry) => entry.id === itemId);
          closeCrop();
          if (item) void patchItem(item, { image_url: imageUrl });
        }}
      />
    </PageBody>
  );
}
