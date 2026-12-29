"use client";

import { useApp } from "@/context/AppContext";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";

type Props = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function PaginationBar({ page, pageSize, total, onPageChange }: Props) {
  const { translate } = useApp();
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="pager flex w-full items-center justify-end gap-2">
      <span>{translate("pager.page", { page, pages })}</span>
      <ButtonSecondary type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        {translate("pager.prev")}
      </ButtonSecondary>
      <ButtonSecondary type="button" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
        {translate("pager.next")}
      </ButtonSecondary>
    </div>
  );
}
