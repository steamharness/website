import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Store } from "lucide-react";
import { AppearanceMenu } from "@/components/AppearanceMenu";
import { Brand } from "@/components/Brand";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useTranslation } from "@/i18n/react";
import { docsPage, SITE_LINKS } from "@/lib/links";
import type { LocalePreference } from "@/i18n";
import type { ThemeMode } from "@/state";

interface SiteHeaderProps {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  localePreference: LocalePreference;
  onLocalePreferenceChange: (preference: LocalePreference) => void;
}

export function SiteHeader(props: SiteHeaderProps) {
  const { t, i18n } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const selectedAnchor = useRef<string | null>(null);
  useEffect(() => {
    const header = headerRef.current;
    if (!header || typeof ResizeObserver === "undefined") return;
    // Text enlargement can make the header taller than its default height.
    const measure = () =>
      document.documentElement.style.setProperty(
        "--header-offset",
        `${Math.ceil(header.getBoundingClientRect().height)}px`,
      );
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(header);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--header-offset");
    };
  }, []);
  const sections = [
    { href: "#films", label: t("navFilms") },
    { href: "#studio", label: t("navStudio") },
    { href: "#product", label: t("navProduct") },
    { href: "#ecosystem", label: t("navEcosystem") },
    { href: "#resources", label: t("navResources") },
  ];
  return (
    <header ref={headerRef} className="site-header">
      <a href="#main" className="skip-link">
        {t("navSkipToContent")}
      </a>
      <div className="site-container header-inner">
        <a href="#top" className="brand-link" aria-label={t("brandName")}>
          <Brand />
        </a>
        <nav aria-label={t("navLabel")} className="desktop-navigation">
          {sections.map((section) => (
            <a key={section.href} href={section.href}>
              {section.label}
            </a>
          ))}
        </nav>
        <div className="header-tools">
          <a href={SITE_LINKS.store} className="header-store"><Store aria-hidden="true" />{t("navStore")}</a>
          <AppearanceMenu {...props} />
          <a href={SITE_LINKS.console} className="header-console">
            {t("goToConsole")}
            <ArrowUpRight aria-hidden="true" />
          </a>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                ref={menuTrigger}
                type="button"
                className="icon-button mobile-menu-trigger"
                aria-label={t("navToggleMenu")}
              >
                <Menu aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="mobile-navigation-sheet"
              onCloseAutoFocus={(event) => {
                // Restoring focus to a sticky trigger can undo the anchor scroll on mobile.
                event.preventDefault();
                const anchor = selectedAnchor.current;
                selectedAnchor.current = null;
                const target = anchor ? document.getElementById(anchor.slice(1)) : null;
                (target ?? menuTrigger.current)?.focus({ preventScroll: true });
              }}
            >
              <SheetTitle className="pr-12">
                <Brand />
              </SheetTitle>
              <SheetDescription>{t("navMenuDescription")}</SheetDescription>
              <nav aria-label={t("navLabel")} className="mobile-navigation">
                {sections.map((section) => (
                  <a
                    key={section.href}
                    href={section.href}
                    onClick={() => {
                      selectedAnchor.current = section.href;
                      setMobileOpen(false);
                    }}
                  >
                    {section.label}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                ))}
                <a href={docsPage(i18n.language)} target="_blank" rel="noreferrer">
                  {t("navDocs")}
                  <ArrowUpRight aria-hidden="true" />
                </a>
                <a href={SITE_LINKS.store} target="_blank" rel="noreferrer">
                  {t("navStore")}
                  <ArrowUpRight aria-hidden="true" />
                </a>
                <a href={SITE_LINKS.console}>
                  {t("goToConsole")}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
