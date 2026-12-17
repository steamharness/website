import { ArrowRight, ArrowUpRight, BookOpen, Download, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudioPreview } from "@/components/StudioPreview";
import { useTranslation } from "@/i18n/react";
import { docsPage, SITE_LINKS, type StudioReleaseStatus } from "@/lib/links";

export function HeroSection({ release }: { release: StudioReleaseStatus }) {
  const { t, i18n } = useTranslation();
  return (
    <section className="hero site-container" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="product-label">
          <Monitor aria-hidden="true" />
          SteamHarness Studio
        </p>
        <h1 id="hero-title">
          <span>{t("heroTitleLead")}</span> <span>{t("heroTitleAccent")}</span>
        </h1>
        <p className="hero-lead">{t("heroLead")}</p>
        <div className="hero-actions">
          {release.state === "missing" ? (
            <Button asChild size="lg">
              <a href={docsPage(i18n.language, "guides/studio/installation")}>
                <BookOpen aria-hidden="true" />
                {t("installationGuide")}
              </a>
            </Button>
          ) : (
            <Button asChild size="lg">
              <a href={release.state === "ready" ? release.release.href : SITE_LINKS.studio}>
                <Download aria-hidden="true" />
                {t("downloadAction")}
              </a>
            </Button>
          )}
          {release.state === "ready" && release.release.macosHref && (
            <Button asChild size="lg">
              <a href={release.release.macosHref}>
                <Download aria-hidden="true" />
                {t("downloadMacAction")}
              </a>
            </Button>
          )}
          <Button asChild variant="outline" size="lg">
            <a href={SITE_LINKS.store}>
              {t("browseStore")}
              <ArrowRight aria-hidden="true" />
            </a>
          </Button>
        </div>
        {release.state === "missing" && <p className="release-note">{t("packageUnavailable")}</p>}
        {release.state === "ready" && (
          <a
            className="release-link"
            href={release.release.docsUrls[i18n.language === "en" ? "en" : "zh-CN"]}
          >
            {t("studioReleaseNotes", { version: release.release.version })}
            <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
      <StudioPreview />
    </section>
  );
}
