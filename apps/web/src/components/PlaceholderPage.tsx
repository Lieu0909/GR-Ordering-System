import { Header } from "@/components/layout/Header";
import { PageBody } from "@/components/layout/PageBody";
import { t, type Locale } from "@/utils/i18n";

export function PlaceholderPage({
  titleKey,
  locale = "zh",
}: {
  titleKey: string;
  locale?: Locale;
}) {
  return (
    <div className="app-shell">
      <Header locale={locale} />
      <PageBody>
        <section className="card">
          <h1>{t(locale, titleKey)}</h1>
          <p className="muted">{t(locale, "placeholder.comingSoon")}</p>
        </section>
      </PageBody>
    </div>
  );
}
