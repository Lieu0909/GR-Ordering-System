"use client";

import { useMemo, useState } from "react";
import {
  createCategory,
  createMenu,
  createOption,
  deleteCategory,
  deleteMenu,
  deleteOption,
  updateCategory,
  updateMenu,
  updateOption,
} from "@/api/menu";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { SearchField } from "@/components/common/SearchField";
import { PageBody } from "@/components/layout/PageBody";
import { CategoriesModal } from "@/components/menu/CategoriesModal";
import { MenuItemModal, type MenuItemDraft } from "@/components/menu/MenuItemModal";
import { CommonConfirmationModal } from "@/components/modals/CommonConfirmationModal";
import { DishVisual } from "@/components/pos/DishVisual";
import { useApp } from "@/context/AppContext";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import type { MenuCategory, MenuItem } from "@/types";
import { localizedName } from "@/utils/i18n";
import { chineseName, englishName } from "@/utils/menu";
import { formatMoney } from "@/utils/money";

type PendingDelete =
  | { type: "item"; id: string }
  | { type: "category"; category: MenuCategory }
  | { type: "option"; id: string }
  | null;

export function MenuSetupPage() {
  const { categories, items, options, locale, refreshMenu, translate, setNotice } = useApp();
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [pending, setPending] = useState<PendingDelete>(null);
  const [optionName, setOptionName] = useState("");
  const [optionZh, setOptionZh] = useState("");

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
    return sortByAlphabetOrPinyin(
      filtered,
      (item) => (locale === "zh" ? chineseName(item) : englishName(item)),
      { locale },
    );
  }, [items, categoryId, query, locale]);

  async function afterSave(message = translate("toast.savedSuccessfully")) {
    await refreshMenu();
    setNotice({ tone: "success", message });
  }

  async function saveItem(draft: MenuItemDraft) {
    const payload = {
      name: draft.name_en,
      name_en: draft.name_en,
      name_zh: draft.name_zh,
      category_id: draft.category_id || categories[0]?.id || "",
      description: draft.name_en,
      description_zh: draft.name_zh,
      price: Number.parseFloat(draft.price) || 0,
      image: draft.image || "soy-chicken",
      image_url: draft.image_url,
      is_active: editingItem?.is_active ?? true,
    };
    if (editingItem) await updateMenu(editingItem.id, payload);
    else await createMenu(payload);
    setItemModalOpen(false);
    setEditingItem(null);
    await afterSave();
  }

  const deleteBody =
    pending?.type === "category" && (itemCountByCategory[pending.category.id] ?? 0) > 0
      ? translate("menu.deleteCategoryWithItems", { count: itemCountByCategory[pending.category.id] ?? 0 })
      : translate("modal.deleteBody");

  return (
    <PageBody>
      <section className="panel menu-listing-panel">
        <div className="page-heading menu-listing-heading">
          <h1>{translate("menu.foodListing")}</h1>
          <div className="heading-actions">
            <ButtonSecondary className="btn-small" type="button" onClick={() => setCategoriesOpen(true)}>
              {translate("menu.categoriesButton")}
            </ButtonSecondary>
            <button
              className="add-icon-btn"
              type="button"
              aria-label={translate("menu.createItem")}
              onClick={() => {
                setEditingItem(null);
                setItemModalOpen(true);
              }}
            >
              +
            </button>
          </div>
        </div>

        <div className="menu-toolbar">
          <SearchField value={query} onChange={setQuery} placeholder={translate("menu.searchItems")} />
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} aria-label={translate("menu.category")}>
            <option value="all">{translate("menu.allCategories")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {localizedName(locale, category)}
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table className="food-listing-table">
            <thead>
              <tr>
                <th>{translate("menu.picture")}</th>
                <th>{translate("menu.englishName")}</th>
                <th>{translate("menu.chineseName")}</th>
                <th>{translate("menu.price")}</th>
                <th>{translate("listing.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="food-thumb">
                      <DishVisual image={item.image} imageUrl={item.image_url} label={englishName(item)} />
                    </div>
                  </td>
                  <td>{englishName(item)}</td>
                  <td>{chineseName(item)}</td>
                  <td>{formatMoney(item.price)}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="icon-btn"
                        type="button"
                        aria-label={translate("listing.edit")}
                        onClick={() => {
                          setEditingItem(item);
                          setItemModalOpen(true);
                        }}
                      >
                        ✎
                      </button>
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
              ))}
            </tbody>
          </table>
          {visibleItems.length === 0 ? <p className="muted">{translate("menu.emptyItems")}</p> : null}
        </div>
      </section>

      <section className="panel menu-options-panel">
        <h2>{translate("menu.options")}</h2>
        <div className="inline-form">
          <input value={optionName} placeholder={translate("menu.englishName")} onChange={(event) => setOptionName(event.target.value)} />
          <input value={optionZh} placeholder={translate("menu.chineseName")} onChange={(event) => setOptionZh(event.target.value)} />
          <ButtonPrimary
            type="button"
            onClick={async () => {
              if (!optionName.trim() && !optionZh.trim()) return;
              const nameEn = optionName.trim() || optionZh.trim();
              const nameZh = optionZh.trim() || nameEn;
              await createOption({ name: nameEn, name_zh: nameZh, is_active: true });
              setOptionName("");
              setOptionZh("");
              await afterSave();
            }}
          >
            {translate("menu.add")}
          </ButtonPrimary>
        </div>
        {options.map((option) => (
          <div key={option.id} className="menu-row">
            <input
              defaultValue={option.name}
              onBlur={(event) => updateOption(option.id, { name: event.target.value }).then(() => afterSave())}
            />
            <input
              defaultValue={option.name_zh}
              onBlur={(event) => updateOption(option.id, { name_zh: event.target.value }).then(() => afterSave())}
            />
            <ButtonSecondary type="button" onClick={() => setPending({ type: "option", id: option.id })}>
              {translate("menu.delete")}
            </ButtonSecondary>
          </div>
        ))}
      </section>

      <MenuItemModal
        open={itemModalOpen}
        item={editingItem}
        categories={categories}
        onClose={() => {
          setItemModalOpen(false);
          setEditingItem(null);
        }}
        onSave={saveItem}
      />
      <CategoriesModal
        open={categoriesOpen}
        categories={categories}
        onClose={() => setCategoriesOpen(false)}
        onSave={async (id, draft) => {
          await updateCategory(id, {
            name: draft.name_en,
            name_en: draft.name_en,
            name_zh: draft.name_zh,
          });
          await refreshMenu();
        }}
        onCreate={async (draft) => {
          await createCategory({
            name: draft.name_en,
            name_en: draft.name_en,
            name_zh: draft.name_zh,
            sort_order: categories.length + 1,
            is_active: true,
          });
          await refreshMenu();
        }}
        onDelete={(category) => setPending({ type: "category", category })}
      />
      <CommonConfirmationModal
        open={Boolean(pending)}
        title={translate("modal.deleteTitle")}
        body={deleteBody}
        onConfirm={async () => {
          if (!pending) return;
          if (pending.type === "category") await deleteCategory(pending.category.id);
          if (pending.type === "item") await deleteMenu(pending.id);
          if (pending.type === "option") await deleteOption(pending.id);
          setPending(null);
          await afterSave(translate("toast.deleted"));
        }}
        onClose={() => setPending(null)}
      />
    </PageBody>
  );
}
