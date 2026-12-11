import { useTranslation } from "@/i18n/react";

export function Brand() {
  const { t } = useTranslation();
  return (
    <span className="brand">
      <img
        src={`${import.meta.env.BASE_URL}brand/steamharness-icon-mark.svg`}
        width="40"
        height="40"
        alt=""
      />
      <span>{t("brandName")}</span>
    </span>
  );
}
