import { createInstance, type i18n as I18nInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  persistLocale,
  readStoredLocale,
  resolveLocalePreference,
  resolveSystemLocale,
  setHtmlLang,
  type LocalePreference,
  type SupportedLocale,
} from "./locale";
import { en } from "./resources/en";
import { zhCN } from "./resources/zh-CN";

export const WEBSITE_NAMESPACE = "websiteWeb";
export const WEBSITE_LOCALE_STORAGE_KEY = "workflow-website:locale";
export type WebsiteResourceKey = keyof typeof en;

export const resources = {
  en: { [WEBSITE_NAMESPACE]: en },
  "zh-CN": { [WEBSITE_NAMESPACE]: zhCN },
} as const;

export const i18n: I18nInstance = createInstance();
i18n.use(initReactI18next);

let initialized = false;
let storageKey = WEBSITE_LOCALE_STORAGE_KEY;
let systemLanguages: readonly string[] | undefined;
let hookedSystemLanguage = false;

export function initWebsiteI18n(options?: {
  preference?: LocalePreference;
  storageKey?: string;
  systemLanguages?: readonly string[];
}): SupportedLocale {
  if (options?.systemLanguages !== undefined) systemLanguages = options.systemLanguages;
  if (options?.storageKey) storageKey = options.storageKey;
  const preference = options?.preference ?? readStoredLocale(storageKey);
  const locale = resolveLocalePreference(preference, systemLanguages);

  if (!initialized) {
    initialized = true;
    i18n.init({
      lng: locale,
      fallbackLng: DEFAULT_LOCALE,
      defaultNS: WEBSITE_NAMESPACE,
      ns: [WEBSITE_NAMESPACE],
      resources,
      initImmediate: false,
      interpolation: { escapeValue: false },
      returnEmptyString: false,
    });
  } else {
    void i18n.changeLanguage(locale);
  }

  if (typeof window !== "undefined" && !hookedSystemLanguage) {
    hookedSystemLanguage = true;
    window.addEventListener("languagechange", handleSystemLanguageChange);
  }
  setHtmlLang(i18n.language);
  return locale;
}

function handleSystemLanguageChange(): void {
  if (readStoredLocale(storageKey) !== "system") return;
  void i18n.changeLanguage(resolveSystemLocale(systemLanguages));
}

export function readWebsiteLocalePreference(): LocalePreference {
  return readStoredLocale(storageKey);
}

export function setWebsiteLocalePreference(preference: LocalePreference): void {
  persistLocale(storageKey, preference);
  void i18n.changeLanguage(resolveLocalePreference(preference, systemLanguages));
}

export function getWebsiteLocale(): SupportedLocale {
  return (i18n.language === "en" ? "en" : DEFAULT_LOCALE) as SupportedLocale;
}

export const WEBSITE_SUPPORTED_LOCALES: readonly SupportedLocale[] = SUPPORTED_LOCALES;
export type { LocalePreference, SupportedLocale };
