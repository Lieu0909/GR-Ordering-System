"use client";

import { NamedListModal, type NamedListDraft } from "@/components/menu/NamedListModal";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import type { MenuCategory } from "@/types";
import { DEMO_MENU_CREATE_LIMIT, isDemoCreateLimitReached } from "@/utils/demoSession";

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
  const { user } = useAuth();
  return (
    <NamedListModal
      open={open}
      title={translate("menu.categoriesManage")}
      subtitle={translate("menu.categoriesHint")}
      rows={categories}
      onClose={onClose}
      onSave={onSave}
      onCreate={onCreate}
      createBlockedMessage={
        isDemoCreateLimitReached(user, categories.length)
          ? translate("menu.demoCategoryLimit", { count: DEMO_MENU_CREATE_LIMIT })
          : undefined
      }
      onDelete={(row) => {
        const category = categories.find((entry) => entry.id === row.id);
        if (category) onDelete(category);
      }}
    />
  );
}
