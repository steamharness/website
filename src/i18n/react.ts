import { useTranslation as useI18nextTranslation } from "react-i18next";
import { WEBSITE_NAMESPACE, type WebsiteResourceKey } from "./index";

export interface WebsiteTranslation {
  t: (key: WebsiteResourceKey, options?: Record<string, unknown>) => string;
  i18n: { language: string; resolvedLanguage?: string };
}

export function useTranslation(): WebsiteTranslation {
  const { t, i18n } = useI18nextTranslation();
  const translate = (key: WebsiteResourceKey, options?: Record<string, unknown>) =>
    (t as unknown as (key: string, options?: Record<string, unknown>) => string)(key, {
      ns: WEBSITE_NAMESPACE,
      ...options,
    });
  return { t: translate, i18n };
}
