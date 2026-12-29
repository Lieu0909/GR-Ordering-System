"use client";

import { NamedListModal, type NamedListDraft } from "@/components/menu/NamedListModal";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import type { MenuOption } from "@/types";
import { DEMO_MENU_CREATE_LIMIT, isDemoCreateLimitReached } from "@/utils/demoSession";

type Props = {
  open: boolean;
  options: MenuOption[];
  onClose: () => void;
  onSave: (id: string, draft: NamedListDraft) => Promise<void>;
  onCreate: (draft: NamedListDraft) => Promise<void>;
  onDelete: (option: MenuOption) => void;
};

export function OptionalRequestsModal({ open, options, onClose, onSave, onCreate, onDelete }: Props) {
  const { translate } = useApp();
  const { user } = useAuth();
  return (
    <NamedListModal
      open={open}
      title={translate("menu.optionalRequestsManage")}
      subtitle={translate("menu.optionalRequestsHint")}
      rows={options}
      onClose={onClose}
      onSave={onSave}
      onCreate={onCreate}
      createBlockedMessage={
        isDemoCreateLimitReached(user, options.length)
          ? translate("menu.demoOptionLimit", { count: DEMO_MENU_CREATE_LIMIT })
          : undefined
      }
      onDelete={(row) => {
        const option = options.find((entry) => entry.id === row.id);
        if (option) onDelete(option);
      }}
    />
  );
}
