"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { submitEnquiry } from "@/api/enquiry";
import {
  hasCustomNameCardPhoto,
  NAME_CARD_PROFILE_PICTURE_PATH,
  nameCardDisplayName,
} from "@/config/gdigitalNameCard";
import { useApp } from "@/context/AppContext";

type Props = {
  onClose: () => void;
};

export function GDigitalPage({ onClose }: Props) {
  const { translate } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const displayName = nameCardDisplayName() || translate("gdigital.placeholderName");
  const showPhoto = hasCustomNameCardPhoto();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      nodes.forEach((node) => node.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) entry.target.classList.add("is-visible");
          }
        },
        { root, threshold: 0.18 },
      );
      nodes.forEach((node) => observer.observe(node));
      return () => {
        observer.disconnect();
        document.body.style.overflow = previousOverflow;
      };
    }

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!name.trim()) {
      setError(translate("gdigital.needName"));
      return;
    }
    if (!phone.trim()) {
      setError(translate("gdigital.needPhone"));
      return;
    }
    setLoading(true);
    try {
      await submitEnquiry({ name: name.trim(), phone: phone.trim(), remarks: remarks.trim() });
      setSuccess(translate("gdigital.sent"));
      setName("");
      setPhone("");
      setRemarks("");
    } catch (err) {
      setError(err instanceof Error ? err.message : translate("gdigital.sendError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="gdigital-page" ref={rootRef} role="dialog" aria-modal="true" aria-label={translate("gdigital.brand")}>
      <div className="gdigital-ambient" aria-hidden="true">
        <span className="gdigital-orb gdigital-orb-a" />
        <span className="gdigital-orb gdigital-orb-b" />
      </div>
      <header className="gdigital-page-header">
        <strong>{translate("gdigital.brand")}</strong>
        <button className="gdigital-close" type="button" onClick={onClose}>
          {translate("gdigital.closePage")}
        </button>
      </header>

      <div className="gdigital-page-scroll">
        <section className="gdigital-hero" data-reveal>
          <div className="gdigital-contact panel">
            <p className="gdigital-kicker">{translate("gdigital.brand")}</p>
            <h1>{translate("gdigital.contactTitle")}</h1>
            <p className="gdigital-lead">{translate("gdigital.contactLead")}</p>
            <form onSubmit={(event) => void onSubmit(event)}>
              <label>
                {translate("gdigital.name")}
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={translate("gdigital.namePlaceholder")}
                  autoComplete="name"
                />
              </label>
              <label>
                {translate("gdigital.phone")}
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={translate("gdigital.phonePlaceholder")}
                  autoComplete="tel"
                />
              </label>
              <label>
                {translate("gdigital.remarks")}
                <textarea
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  placeholder={translate("gdigital.remarksPlaceholder")}
                  rows={5}
                />
              </label>
              <p className="gdigital-email-note">{translate("gdigital.emailNote")}</p>
              {error ? <p className="auth-error">{error}</p> : null}
              {success ? <p className="gdigital-success">{success}</p> : null}
              <button className="gdigital-primary-btn gdigital-send" type="submit" disabled={loading}>
                {loading ? translate("gdigital.sending") : `${translate("gdigital.send")} →`}
              </button>
            </form>
          </div>

          <aside className="gdigital-namecard panel" data-reveal>
            <p className="gdigital-kicker">{translate("gdigital.nameCardTitle")}</p>
            <div className="gdigital-avatar" aria-hidden={!showPhoto}>
              {showPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={NAME_CARD_PROFILE_PICTURE_PATH} alt={displayName} />
              ) : (
                <span>{translate("gdigital.placeholderPhoto")}</span>
              )}
            </div>
            <h2>{displayName}</h2>
            <h3>{translate("gdigital.experienceTitle")}</h3>
            <ul>
              <li>{translate("gdigital.experienceFranchise")}</li>
              <li>{translate("gdigital.experienceGov")}</li>
              <li>{translate("gdigital.experienceInfra")}</li>
              <li>{translate("gdigital.experienceRole")}</li>
            </ul>
          </aside>
        </section>

        <section className="gdigital-about">
          <p className="gdigital-kicker" data-reveal>
            {translate("gdigital.aboutKicker")}
          </p>
          <article className="gdigital-about-card" data-reveal>
            <h2>{translate("gdigital.aboutPassionTitle")}</h2>
            <p>{translate("gdigital.aboutPassionLead")}</p>
            <p>{translate("gdigital.aboutPassionBody")}</p>
          </article>
          <article className="gdigital-about-card" data-reveal>
            <h2>{translate("gdigital.aboutTrustTitle")}</h2>
            <p>{translate("gdigital.aboutTrustLead")}</p>
            <p>{translate("gdigital.aboutTrustBody")}</p>
          </article>
          <article className="gdigital-about-card" data-reveal>
            <h2>{translate("gdigital.aboutFurtherTitle")}</h2>
            <p>{translate("gdigital.aboutFurtherBody")}</p>
          </article>
          <footer className="gdigital-closing" data-reveal>
            <strong>{translate("gdigital.closing")}</strong>
            <span>{translate("gdigital.copyright")}</span>
          </footer>
        </section>
      </div>
    </div>
  );
}
