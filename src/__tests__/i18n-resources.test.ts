import { describe, expect, it } from "vitest";
import { en } from "@/i18n/resources/en";
import { zhCN } from "@/i18n/resources/zh-CN";

describe("website translations", () => {
  it("keeps the Chinese and English resources in sync", () => {
    const englishKeys = Object.keys(en).sort();
    const chineseKeys = Object.keys(zhCN).sort();
    // 任一侧新增文案而忘记另一侧时，切换语言就会显示成键名。
    expect(chineseKeys).toEqual(englishKeys);
  });

  it("uses the same interpolation placeholders in both languages", () => {
    const placeholders = (value: string) => [...value.matchAll(/\{\{(\w+)\}\}/gu)].map((match) => match[1]).sort();
    for (const key of Object.keys(en) as Array<keyof typeof en>) {
      expect(placeholders(zhCN[key])).toEqual(placeholders(en[key]));
    }
  });

  it("never ships an empty string, which i18next treats as a missing translation", () => {
    for (const [key, value] of Object.entries({ ...en, ...zhCN })) {
      expect(value.trim(), `${key} must not be blank`).not.toBe("");
    }
  });
});
