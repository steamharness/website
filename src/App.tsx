import { useEffect, useState } from "react";
import { I18nextProvider } from "react-i18next";
import { ThemeProvider, useTheme } from "next-themes";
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
import { THEME_STORAGE_KEY, type ThemeMode } from "@/state";
import { useTranslation } from "@/i18n/react";

export function App() {
  return (
    <ThemeProvider
      attribute={["class", "data-theme"]}
      defaultTheme="system"
      storageKey={THEME_STORAGE_KEY}
    >
      <I18nextProvider i18n={i18n}>
        <TooltipProvider>
          <SiteShell />
        </TooltipProvider>
      </I18nextProvider>
    </ThemeProvider>
  );
}

function SiteShell() {
  const { theme: themePreference, setTheme, resolvedTheme } = useTheme();
  const { t, i18n: currentI18n } = useTranslation();
  const theme: ThemeMode =
    themePreference === "light" || themePreference === "dark"
      ? themePreference
      : "system";
  const [localePreference, setLocalePreference] = useState<LocalePreference>(
    () => readWebsiteLocalePreference(),
  );

  useEffect(() => {
    document.documentElement.lang = currentI18n.language;
    document.title = t("metaTitle");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t("metaDescription"));
  }, [currentI18n.language]);

  useEffect(() => {
    const color = getComputedStyle(document.documentElement)
      .getPropertyValue("--background")
      .trim();
    if (color)
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", color);
  }, [resolvedTheme]);

  return (
    <div id="top" className="site-shell">
      <SiteHeader
        theme={theme}
        onThemeChange={(next) => setTheme(next)}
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
