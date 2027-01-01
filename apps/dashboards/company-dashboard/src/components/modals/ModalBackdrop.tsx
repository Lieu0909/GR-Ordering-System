"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { useBackdropClose } from "@/hooks/useBackdropClose";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "onClick" | "onMouseDown" | "onPointerDown"> & {
  onClose: () => void;
  children?: ReactNode;
};

export function ModalBackdrop({ onClose, children, role = "presentation", ...rest }: Props) {
  const backdropClose = useBackdropClose(onClose);

  return (
    <div {...rest} role={role} {...backdropClose}>
      {children}
    </div>
  );
}
