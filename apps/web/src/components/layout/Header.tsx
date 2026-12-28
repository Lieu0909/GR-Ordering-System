import Link from "next/link";
import { NAV_ITEMS, SHOP_NAME } from "@/constants";
import { t, type Locale } from "@/utils/i18n";

export function Header({ locale = "zh" }: { locale?: Locale }) {
  return (
    <header className="app-header">
      <Link className="brand" href="/">
        <strong>{SHOP_NAME}</strong>
        <span>{t(locale, "tagline")}</span>
      </Link>
      <nav className="nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href}>
            {t(locale, item.labelKey)}
          </Link>
        ))}
      </nav>
    </header>
  );
}
