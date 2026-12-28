"use client";

import { NamedListModal, type NamedListDraft } from "@/components/menu/NamedListModal";
import { useApp } from "@/context/AppContext";
import type { MenuCategory } from "@/types";

type Props = {
  open: boolean;
  categories: MenuCategory[];
  onClose: () => void;
  onSave: (id: string, draft: NamedListDraft) => Promise<void>;
  onCreate: (draft: NamedListDraft) => Promise<void>;
  onDelete: (category: MenuCategory) => void;
};

export function CategoriesModal({ open, categories, onClose, onSave, onCreate, onDelete }: Props) {
  const { translate } = useApp();
  return (
    <NamedListModal
      open={open}
      title={translate("menu.categoriesManage")}
      subtitle={translate("menu.categoriesHint")}
      rows={categories}
      onClose={onClose}
      onSave={onSave}
      onCreate={onCreate}
      onDelete={(row) => {
        const category = categories.find((entry) => entry.id === row.id);
        if (category) onDelete(category);
      }}
    />
  );
}
