import { useTranslation } from "@/i18n/react";
import {
  MonitorCog,
  MonitorSmartphone,
  Moon,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { LocalePreference } from "@/i18n";
import type { ThemeMode } from "@/state";

interface AppearanceMenuProps {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  localePreference: LocalePreference;
  onLocalePreferenceChange: (preference: LocalePreference) => void;
}

/** 语言与外观放在同一个入口里，头部只保留一组图标按钮。 */
export function AppearanceMenu({
  theme,
  onThemeChange,
  localePreference,
  onLocalePreferenceChange,
}: AppearanceMenuProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="appearance-trigger"
          aria-label={t("appearanceLabel")}
          title={t("appearanceLabel")}
        >
          <MonitorCog aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>{t("languageLabel")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={localePreference}
          onValueChange={(value) =>
            onLocalePreferenceChange(value as LocalePreference)
          }
        >
          <DropdownMenuRadioItem value="system">
            {t("appearanceSystem")}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="zh-CN">中文</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="en">English</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("themeLabel")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(value) => onThemeChange(value as ThemeMode)}
        >
          <DropdownMenuRadioItem value="system">
            <MonitorSmartphone aria-hidden="true" />
            {t("appearanceSystem")}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="light">
            <Sun aria-hidden="true" />
            {t("appearanceLight")}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon aria-hidden="true" />
            {t("appearanceDark")}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
