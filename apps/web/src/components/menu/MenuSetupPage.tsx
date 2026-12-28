"use client";

import { useEffect, useState } from "react";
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
import { PageBody } from "@/components/layout/PageBody";
import { CommonConfirmationModal } from "@/components/modals/CommonConfirmationModal";
import { useApp } from "@/context/AppContext";
import { localizedName } from "@/utils/i18n";

export function MenuSetupPage() {
  const { categories, items, options, locale, refreshMenu, translate, setNotice } = useApp();
  const [categoryName, setCategoryName] = useState("");
  const [categoryZh, setCategoryZh] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemZh, setItemZh] = useState("");
  const [itemPrice, setItemPrice] = useState("8.50");
  const [itemCategory, setItemCategory] = useState(categories[0]?.id ?? "");
  const [optionName, setOptionName] = useState("");
  const [optionZh, setOptionZh] = useState("");
  const [pending, setPending] = useState<{ type: "category" | "item" | "option"; id: string } | null>(null);

  useEffect(() => {
    if (!itemCategory && categories[0]) setItemCategory(categories[0].id);
  }, [categories, itemCategory]);

  async function afterSave() {
    await refreshMenu();
    setNotice({ tone: "success", message: translate("toast.menuSaved") });
  }

  return (
    <PageBody>
      <section className="panel">
        <h1>{translate("menu.title")}</h1>
        <div className="menu-grid">
          <article className="panel-block">
            <h2>{translate("menu.categories")}</h2>
            <div className="inline-form">
              <input value={categoryName} placeholder={translate("menu.name")} onChange={(e) => setCategoryName(e.target.value)} />
              <input value={categoryZh} placeholder={translate("menu.nameZh")} onChange={(e) => setCategoryZh(e.target.value)} />
              <ButtonPrimary
                type="button"
                onClick={async () => {
                  if (!categoryName.trim()) return;
                  await createCategory({
                    name: categoryName.trim(),
                    name_zh: categoryZh.trim() || categoryName.trim(),
                    sort_order: categories.length + 1,
                    is_active: true,
                  });
                  setCategoryName("");
                  setCategoryZh("");
                  await afterSave();
                }}
              >
                {translate("menu.add")}
              </ButtonPrimary>
            </div>
            {categories.map((category) => (
              <div key={category.id} className="menu-row">
                <input
                  defaultValue={category.name}
                  onBlur={(event) => updateCategory(category.id, { name: event.target.value }).then(afterSave)}
                />
                <label>
                  <input
                    type="checkbox"
                    checked={category.is_active}
                    onChange={(event) => updateCategory(category.id, { is_active: event.target.checked }).then(afterSave)}
                  />
                  {translate("menu.active")}
                </label>
                <ButtonSecondary type="button" onClick={() => setPending({ type: "category", id: category.id })}>
                  {translate("menu.delete")}
                </ButtonSecondary>
              </div>
            ))}
          </article>

          <article className="panel-block">
            <h2>{translate("menu.items")}</h2>
            <div className="inline-form">
              <input value={itemName} placeholder={translate("menu.name")} onChange={(e) => setItemName(e.target.value)} />
              <input value={itemZh} placeholder={translate("menu.nameZh")} onChange={(e) => setItemZh(e.target.value)} />
              <select value={itemCategory} onChange={(e) => setItemCategory(e.target.value)}>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {localizedName(locale, category)}
                  </option>
                ))}
              </select>
              <input value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} />
              <ButtonPrimary
                type="button"
                onClick={async () => {
                  if (!itemName.trim() || !itemCategory) return;
                  await createMenu({
                    name: itemName.trim(),
                    name_zh: itemZh.trim() || itemName.trim(),
                    category_id: itemCategory,
                    description: itemName.trim(),
                    description_zh: itemZh.trim() || itemName.trim(),
                    price: Number.parseFloat(itemPrice) || 0,
                    image: "soy-chicken",
                    is_active: true,
                  });
                  setItemName("");
                  setItemZh("");
                  await afterSave();
                }}
              >
                {translate("menu.add")}
              </ButtonPrimary>
            </div>
            {items.map((item) => (
              <div key={item.id} className="menu-row">
                <input defaultValue={item.name} onBlur={(event) => updateMenu(item.id, { name: event.target.value }).then(afterSave)} />
                <input
                  defaultValue={item.price}
                  onBlur={(event) => updateMenu(item.id, { price: Number.parseFloat(event.target.value) || 0 }).then(afterSave)}
                />
                <label>
                  <input
                    type="checkbox"
                    checked={item.is_active}
                    onChange={(event) => updateMenu(item.id, { is_active: event.target.checked }).then(afterSave)}
                  />
                  {translate("menu.active")}
                </label>
                <ButtonSecondary type="button" onClick={() => setPending({ type: "item", id: item.id })}>
                  {translate("menu.delete")}
                </ButtonSecondary>
              </div>
            ))}
          </article>

          <article className="panel-block">
            <h2>{translate("menu.options")}</h2>
            <div className="inline-form">
              <input value={optionName} placeholder={translate("menu.name")} onChange={(e) => setOptionName(e.target.value)} />
              <input value={optionZh} placeholder={translate("menu.nameZh")} onChange={(e) => setOptionZh(e.target.value)} />
              <ButtonPrimary
                type="button"
                onClick={async () => {
                  if (!optionName.trim()) return;
                  await createOption({
                    name: optionName.trim(),
                    name_zh: optionZh.trim() || optionName.trim(),
                    is_active: true,
                  });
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
                <input defaultValue={option.name} onBlur={(event) => updateOption(option.id, { name: event.target.value }).then(afterSave)} />
                <label>
                  <input
                    type="checkbox"
                    checked={option.is_active}
                    onChange={(event) => updateOption(option.id, { is_active: event.target.checked }).then(afterSave)}
                  />
                  {translate("menu.active")}
                </label>
                <ButtonSecondary type="button" onClick={() => setPending({ type: "option", id: option.id })}>
                  {translate("menu.delete")}
                </ButtonSecondary>
              </div>
            ))}
          </article>
        </div>
      </section>
      <CommonConfirmationModal
        open={Boolean(pending)}
        title={translate("modal.deleteTitle")}
        body={translate("modal.deleteBody")}
        onConfirm={async () => {
          if (!pending) return;
          if (pending.type === "category") await deleteCategory(pending.id);
          if (pending.type === "item") await deleteMenu(pending.id);
          if (pending.type === "option") await deleteOption(pending.id);
          setPending(null);
          await afterSave();
        }}
        onClose={() => setPending(null)}
      />
    </PageBody>
  );
}
