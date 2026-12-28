"use client";

import { NamedListModal, type NamedListDraft } from "@/components/menu/NamedListModal";
import { useApp } from "@/context/AppContext";
import type { MenuOption } from "@/types";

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
  return (
    <NamedListModal
      open={open}
      title={translate("menu.optionalRequestsManage")}
      subtitle={translate("menu.optionalRequestsHint")}
      rows={options}
      onClose={onClose}
      onSave={onSave}
      onCreate={onCreate}
      onDelete={(row) => {
        const option = options.find((entry) => entry.id === row.id);
        if (option) onDelete(option);
      }}
    />
  );
}
