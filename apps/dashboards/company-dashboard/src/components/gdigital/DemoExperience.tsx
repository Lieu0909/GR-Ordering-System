"use client";

import { useEffect, useState } from "react";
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

export function DemoExperience({ welcomeRequest = 0 }: { welcomeRequest?: number }) {
  const { user } = useAuth();
  const { translate } = useApp();
  const demo = isDemoUser(user);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [fabVisible, setFabVisible] = useState(false);
  const [pageOpen, setPageOpen] = useState(false);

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

  if (!demo) return null;

  function closeWelcome() {
    dismissDemoWelcome();
    setWelcomeOpen(false);
    setFabVisible(true);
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
          className="gdigital-fab"
          type="button"
          onClick={() => setPageOpen(true)}
        >
          {translate("gdigital.openPage")}
        </button>
      ) : null}

      {pageOpen ? <GDigitalPage onClose={() => setPageOpen(false)} /> : null}
    </>
  );
}
