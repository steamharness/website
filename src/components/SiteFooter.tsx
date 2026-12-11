import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/Brand";
import { useTranslation } from "@/i18n/react";
import { docsPage, SITE_LINKS } from "@/lib/links";

export function SiteFooter() {
  const { t, i18n } = useTranslation();
  return (
    <footer className="site-footer site-container">
      <div className="footer-main">
        <div>
          <a className="brand-link" href="#top">
            <Brand />
          </a>
          <p>{t("footerText")}</p>
        </div>
        <nav aria-label={t("footerLinksLabel")}>
          <a href={docsPage(i18n.language)} target="_blank" rel="noreferrer">
            {t("footerDocs")}
            <ArrowUpRight aria-hidden="true" />
          </a>
          <a href={SITE_LINKS.store} target="_blank" rel="noreferrer">
            {t("footerStore")}
            <ArrowUpRight aria-hidden="true" />
          </a>
          <a href={SITE_LINKS.console}>
            {t("goToConsole")}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} SteamHarness</span>
        <a href="#top">
          {t("footerBackToTop")}
          <ArrowUp aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
