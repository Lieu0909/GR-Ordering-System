import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { PageBody } from "@/components/layout/PageBody";
import { HealthStatus } from "@/components/HealthStatus";
import { NAV_ITEMS, SHOP_NAME } from "@/constants";
import { t } from "@/utils/i18n";

const locale = "zh";

export default function HomePage() {
  return (
    <div className="app-shell">
      <Header locale={locale} />
      <PageBody>
        <section className="card">
          <h1>
            {SHOP_NAME} · {t(locale, "home.heading")}
          </h1>
          <p className="muted">{t(locale, "home.intro")}</p>
        </section>
        <HealthStatus locale={locale} />
        <section className="card">
          <div className="link-grid">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href}>
                {t(locale, item.labelKey)}
              </Link>
            ))}
          </div>
        </section>
      </PageBody>
    </div>
  );
}
