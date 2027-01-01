"use client";

import { useRef, type MouseEvent, type PointerEvent } from "react";

type BackdropEvent = MouseEvent<HTMLElement> | PointerEvent<HTMLElement>;

export function useBackdropClose(onClose: () => void) {
  const pressedOnBackdropRef = useRef(false);

  function markPress(event: BackdropEvent) {
    pressedOnBackdropRef.current = event.target === event.currentTarget;
  }

  return {
    onPointerDown: markPress,
    onMouseDown: markPress,
    onClick: (event: MouseEvent<HTMLElement>) => {
      const pressedOnBackdrop = pressedOnBackdropRef.current;
      pressedOnBackdropRef.current = false;
      if (pressedOnBackdrop && event.target === event.currentTarget) {
        onClose();
      }
    },
  };
}
