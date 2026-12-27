import { useEffect, useState } from "react";
import { I18nextProvider } from "react-i18next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  i18n,
  readWebsiteLocalePreference,
  setWebsiteLocalePreference,
  type LocalePreference,
} from "@/i18n";
import { HomePage } from "@/pages/HomePage";
import { useWebsiteTheme } from "@/state";
import { useTranslation } from "@/i18n/react";

export function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <TooltipProvider>
        <SiteShell />
      </TooltipProvider>
    </I18nextProvider>
  );
}

function SiteShell() {
  const { theme, changeTheme } = useWebsiteTheme();
  const { t, i18n: currentI18n } = useTranslation();
  const [localePreference, setLocalePreference] = useState<LocalePreference>(
    () => readWebsiteLocalePreference(),
  );

  // On a direct link the browser can look for the fragment before React mounts.
  useEffect(() => {
    if (!window.location.hash) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.lang = currentI18n.language;
    document.title = t("metaTitle");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t("metaDescription"));
  }, [currentI18n.language]);

  return (
    <div id="top" className="site-shell">
      <SiteHeader
        theme={theme}
        onThemeChange={changeTheme}
        localePreference={localePreference}
        onLocalePreferenceChange={(preference) => {
          setWebsiteLocalePreference(preference);
          setLocalePreference(preference);
        }}
      />
      <HomePage />
      <SiteFooter />
    </div>
  );
}
