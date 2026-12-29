
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { submitEnquiry } from "@/api/enquiry";
import {
  hasCustomNameCardPhoto,
  NAME_CARD_PROFILE_PICTURE_PATH,
  nameCardDisplayName,
} from "@/config/gdigitalNameCard";
import { useApp } from "@/context/AppContext";
import type { Locale } from "@/types";
import { t } from "@/utils/i18n";

type Props = {
  onClose: () => void;
};

export function GDigitalPage({ onClose }: Props) {
  const { locale } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const [pageLocale, setPageLocale] = useState<Locale>(locale);
  const translate = (path: string) => t(pageLocale, path);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const displayName =
    nameCardDisplayName() || translate("gdigital.placeholderName");

  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = hasCustomNameCardPhoto() && !photoFailed;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const scrollContainer = root.querySelector(
      ".gdigital-page-scroll",
    );

    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          }
        },
        {
          root: scrollContainer,
          threshold: 0.12,
          rootMargin: "0px 0px -35px 0px",
        },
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

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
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
      await submitEnquiry({
        name: name.trim(),
        phone: phone.trim(),
        remarks: remarks.trim(),
      });

      setSuccess(translate("gdigital.sent"));

      setName("");
      setPhone("");
      setRemarks("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : translate("gdigital.sendError"),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="gdigital-page"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={translate("gdigital.brand")}
      lang={pageLocale === "zh" ? "zh-CN" : "en"}
    >
      {/* Animated background */}

      <div className="gdigital-ambient" aria-hidden="true">
        <span className="gdigital-orb gdigital-orb-a" />
        <span className="gdigital-orb gdigital-orb-b" />
        <span className="gdigital-orb gdigital-orb-c" />

        <div className="gdigital-particles">
          {Array.from({ length: 18 }, (_, index) => (
            <span
              key={index}
              className="gdigital-particle"
              style={
                {
                  "--particle-index": index,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* Header */}

      <header className="gdigital-page-header">
        <strong className="gdigital-brand">
          {translate("gdigital.brand")}
          <span>.</span>
        </strong>

        <div className="gdigital-page-actions">
          <button
            className="gdigital-close"
            type="button"
            onClick={onClose}
            aria-label={translate("gdigital.closePage")}
          >
            <span className="gdigital-close-icon">×</span>
            {translate("gdigital.closePage")}
          </button>
        </div>
        <button
            className="gdigital-lang"
            type="button"
            onClick={() => {
              setPageLocale((current) => (current === "zh" ? "en" : "zh"));
              setError("");
              setSuccess("");
            }}
            aria-label={translate("gdigital.switchLanguage")}
          >
            {pageLocale === "zh" ? "EN" : "中文"}
          </button>
      </header>

      {/* Main content */}

      <div className="gdigital-page-scroll">
        {/* HERO */}

        <section className="gdigital-hero">
          <div className="gdigital-contact panel" data-reveal>
            <div className="gdigital-hero-decoration" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <p className="gdigital-kicker">
              <span className="gdigital-kicker-dot" />
              {translate("gdigital.brand")}
            </p>

            <h1>{translate("gdigital.contactTitle")}</h1>

            <p className="gdigital-lead">
              {translate("gdigital.contactLead")}
            </p>

            <div className="gdigital-form-divider">
              <span />
              <span />
              <span />
            </div>

            <form onSubmit={(event) => void onSubmit(event)}>
              <label>
                <span>{translate("gdigital.name")}</span>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={translate("gdigital.namePlaceholder")}
                  autoComplete="name"
                  disabled={loading}
                  required
                />
              </label>

              <label>
                <span>{translate("gdigital.phone")}</span>

                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={translate("gdigital.phonePlaceholder")}
                  autoComplete="tel"
                  disabled={loading}
                  required
                />
              </label>

              <label>
                <span>{translate("gdigital.remarks")}</span>

                <textarea
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  placeholder={translate("gdigital.remarksPlaceholder")}
                  rows={5}
                  disabled={loading}
                />
              </label>

              <p className="gdigital-email-note">
                <span className="gdigital-note-icon">✦</span>
                {translate("gdigital.emailNote")}
              </p>

              {error && (
                <p className="gdigital-message gdigital-error" role="alert">
                  <span>!</span>
                  {error}
                </p>
              )}

              {success && (
                <p
                  className="gdigital-message gdigital-success"
                  role="status"
                  aria-live="polite"
                >
                  <span>✓</span>
                  {success}
                </p>
              )}

              <button
                className="gdigital-primary-btn gdigital-send"
                type="submit"
                disabled={loading}
              >
                <span>
                  {loading
                    ? translate("gdigital.sending")
                    : translate("gdigital.send")}
                </span>

                {!loading && <span className="gdigital-btn-arrow">→</span>}

                {loading && (
                  <span className="gdigital-spinner" aria-hidden="true" />
                )}
              </button>
            </form>
          </div>

          {/* NAME CARD */}

          <aside className="gdigital-namecard panel">
            <div className="gdigital-card-decoration" aria-hidden="true" />

            <p className="gdigital-kicker">
              {translate("gdigital.nameCardTitle")}
            </p>

            <div className="gdigital-avatar-wrapper">
              <div className="gdigital-avatar-glow" />

              <div
                className="gdigital-avatar"
                aria-hidden={!showPhoto}
              >
                {showPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={NAME_CARD_PROFILE_PICTURE_PATH}
                    alt={displayName}
                    onError={() => setPhotoFailed(true)}
                  />
                ) : (
                  <span className="gdigital-avatar-placeholder">
                    {translate("gdigital.placeholderPhoto")}
                  </span>
                )}
              </div>

              <span className="gdigital-avatar-status" />
            </div>

            <h2>{translate("gdigital.developerName")}</h2>

            <div className="gdigital-card-separator">
              <span />
            </div>

            <h3>{translate("gdigital.experienceTitle")}</h3>

            <ul className="gdigital-experience-list">

              <li>{translate("gdigital.experienceFranchise")}</li>
              <li>{translate("gdigital.experienceGov")}</li>
              <li>{translate("gdigital.experienceInfra")}</li>
              <li>{translate("gdigital.experienceRole")}</li>
            </ul>

            <div className="gdigital-card-footer">
              <span>{translate("gdigital.cardFooterBrand")}</span>
              <span>{translate("gdigital.cardFooterTagline")}</span>
            </div>
          </aside>
        </section>

        {/* ABOUT GDIGITAL */}

        <section className="gdigital-about">
          <div className="gdigital-about-heading" data-reveal>
            <p className="gdigital-kicker">
              <span className="gdigital-kicker-dot" />
              {translate("gdigital.aboutKicker")}
            </p>

            <h2>
              {translate("gdigital.aboutHeadingLead")}
              <span> {translate("gdigital.aboutHeadingAccent")}</span>
              <br />
              {translate("gdigital.aboutHeadingEnd")}
            </h2>
          </div>

          {/* Passion */}

          <article
            className="gdigital-about-card"
            data-reveal
          >
            <div className="gdigital-about-number">01</div>

            <div className="gdigital-about-icon">
              <span>✦</span>
            </div>

            <div className="gdigital-about-content">
              <p className="gdigital-about-lead">
                {translate("gdigital.aboutPassionLead")}
              </p>

              <p>{translate("gdigital.aboutPassionBody")}</p>
            </div>

            <div className="gdigital-about-decoration" />
          </article>

          {/* Trust */}

          <article
            className="gdigital-about-card"
            data-reveal
          >
            <div className="gdigital-about-number">02</div>

            <div className="gdigital-about-icon">
              <span>◇</span>
            </div>

            <div className="gdigital-about-content">
              <p className="gdigital-about-lead">
                {translate("gdigital.aboutTrustLead")}
              </p>

              <p>{translate("gdigital.aboutTrustBody")}</p>
            </div>

            <div className="gdigital-about-decoration" />
          </article>

          {/* Future */}

          <article
            className="gdigital-about-card"
            data-reveal
          >
            <div className="gdigital-about-number">03</div>

            <div className="gdigital-about-icon">
              <span>↗</span>
            </div>

            <div className="gdigital-about-content">
            <p className="gdigital-about-lead">
            {translate("gdigital.aboutFurtherLead")}
              </p>
              <p>{translate("gdigital.aboutFurtherBody")}</p>
            </div>

            <div className="gdigital-about-decoration" />
          </article>

          {/* CLOSING */}

          <footer className="gdigital-closing" data-reveal>
            <div className="gdigital-closing-glow" />

            <p className="gdigital-kicker">
              {translate("gdigital.brand")}
            </p>

            <strong>{translate("gdigital.closing")}</strong>

            <span className="gdigital-closing-line" />

            <span>{translate("gdigital.copyright")}</span>
          </footer>
        </section>
      </div>
    </div>
  );
}
