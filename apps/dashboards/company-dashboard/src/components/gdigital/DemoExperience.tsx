"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GDigitalPage } from "@/components/gdigital/GDigitalPage";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import {
  dismissDemoWelcome,
  isDemoUser,
  isDemoWelcomeDismissed,
  readDemoLoginAt,
  welcomeDelayRemaining,
} from "@/utils/demoSession";
import {
  clampFabTop,
  defaultFabTop,
  isFabDrag,
  loadFabTop,
  readSafeAreaInsets,
  saveFabTop,
} from "@/utils/fabPosition";

function viewportMetrics() {
  const insets = readSafeAreaInsets();
  return {
    height: window.innerHeight,
    insetTop: insets.top,
    insetBottom: insets.bottom,
  };
}

export function DemoExperience({ welcomeRequest = 0 }: { welcomeRequest?: number }) {
  const { user } = useAuth();
  const { translate } = useApp();
  const demo = isDemoUser(user);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [fabVisible, setFabVisible] = useState(false);
  const [pageOpen, setPageOpen] = useState(false);
  const [fabTop, setFabTop] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const dragRef = useRef({
    pointerId: -1,
    startY: 0,
    startTop: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);

  useEffect(() => {
    if (!demo) {
      setWelcomeOpen(false);
      setFabVisible(false);
      setPageOpen(false);
      return;
    }
    if (isDemoWelcomeDismissed()) {
      setWelcomeOpen(false);
      setFabVisible(true);
      return;
    }
    const remaining = welcomeDelayRemaining(readDemoLoginAt());
    const timer = window.setTimeout(() => {
      if (!isDemoWelcomeDismissed()) setWelcomeOpen(true);
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [demo, user?.id]);

  useEffect(() => {
    if (!demo || welcomeRequest < 1) return;
    setWelcomeOpen(true);
  }, [demo, welcomeRequest]);

  useEffect(() => {
    if (!fabVisible) return;
    const place = () => {
      const height = fabRef.current?.offsetHeight ?? 52;
      const viewport = viewportMetrics();
      const stored = loadFabTop();
      setFabTop(clampFabTop(stored ?? defaultFabTop(height, viewport), height, viewport));
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [fabVisible]);

  if (!demo) return null;

  function closeWelcome() {
    dismissDemoWelcome();
    setWelcomeOpen(false);
    setFabVisible(true);
  }

  function currentFabTop() {
    const height = fabRef.current?.offsetHeight ?? 52;
    const viewport = viewportMetrics();
    return clampFabTop(fabTop ?? defaultFabTop(height, viewport), height, viewport);
  }

  function onFabPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const top = currentFabTop();
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startTop: top,
      moved: false,
    };
    suppressClickRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onFabPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    if (dragRef.current.pointerId !== event.pointerId) return;
    const deltaY = event.clientY - dragRef.current.startY;
    if (!dragRef.current.moved && !isFabDrag(deltaY)) return;
    dragRef.current.moved = true;
    setDragging(true);
    const height = fabRef.current?.offsetHeight ?? 52;
    setFabTop(clampFabTop(dragRef.current.startTop + deltaY, height, viewportMetrics()));
  }

  function endFabDrag(event: ReactPointerEvent<HTMLButtonElement>, cancelled = false) {
    if (dragRef.current.pointerId !== event.pointerId) return;
    if (dragRef.current.moved) {
      const height = fabRef.current?.offsetHeight ?? 52;
      const next = clampFabTop(dragRef.current.startTop + (event.clientY - dragRef.current.startY), height, viewportMetrics());
      setFabTop(next);
      saveFabTop(next);
      if (!cancelled) suppressClickRef.current = true;
    }
    dragRef.current.pointerId = -1;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function onFabClick() {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setPageOpen(true);
  }

  return (
    <>
      {welcomeOpen ? (
        <div className="gdigital-welcome-overlay" role="presentation">
          <div
            className="gdigital-welcome"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gdigital-welcome-title"
          >
            <div className="gdigital-rocket" aria-hidden="true">
              <span className="gdigital-rocket-body">▲</span>
              <span className="gdigital-rocket-flame" />
            </div>
            <h2 id="gdigital-welcome-title">{translate("gdigital.welcomeTitle")}</h2>
            <p className="gdigital-welcome-demo">{translate("gdigital.welcomeDemoLine")}</p>
            <button className="gdigital-primary-btn" type="button" onClick={closeWelcome}>
              {translate("gdigital.welcomeClose")}
            </button>
          </div>
        </div>
      ) : null}

      {fabVisible && !pageOpen && !welcomeOpen ? (
        <button
          ref={fabRef}
          className={`gdigital-fab ${dragging ? "is-dragging" : ""} ${fabTop != null ? "is-placed" : ""}`}
          type="button"
          style={fabTop != null ? { top: fabTop, bottom: "auto" } : undefined}
          onPointerDown={onFabPointerDown}
          onPointerMove={onFabPointerMove}
          onPointerUp={endFabDrag}
          onPointerCancel={(event) => endFabDrag(event, true)}
          onClick={onFabClick}
        >
          {translate("gdigital.openPage")}
        </button>
      ) : null}

      {pageOpen ? <GDigitalPage onClose={() => setPageOpen(false)} /> : null}
    </>
  );
}
