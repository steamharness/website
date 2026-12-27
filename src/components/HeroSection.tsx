import { ArrowUpRight, BookOpen, Play, ArrowRight } from "lucide-react";
import { FilmPlayer } from "@/components/FilmPlayer";
import { useTranslation } from "@/i18n/react";
import { filmAsset } from "@/lib/films";
import { docsPage, SITE_LINKS, type StudioReleaseStatus } from "@/lib/links";

export function HeroSection({ release }: { release: StudioReleaseStatus }) {
  const { t } = useTranslation();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="site-container hero-layout">
        <div className="hero-copy">
          <p className="eyebrow">SteamHarness Studio</p>
          <h1 id="hero-title">
            {t("heroTitleLead")} <span>{t("heroTitleAccent")}</span>
          </h1>
          <p className="hero-lead">{t("heroLead")}</p>
          <Downloads release={release} />
        </div>
        <FilmPlayer id="overview">
          <button type="button" className="hero-film">
            <img src={filmAsset("overview", "webp")} width="1620" height="1166" fetchPriority="high" alt="" />
            <span className="play-overview">
              <Play aria-hidden="true" />
              {t("watchOverview")}
              <span>0:30</span>
            </span>
          </button>
        </FilmPlayer>
      </div>
    </section>
  );
}

function Downloads({ release }: { release: StudioReleaseStatus }) {
  const { t, i18n } = useTranslation();
  const download = release.state === "ready" ? release.release : undefined;
  return (
    <div className="downloads">
      <div className="download-actions">
        {release.state === "missing" ? (
          <a href={docsPage(i18n.language, "guides/studio/installation")}>
            <BookOpen aria-hidden="true" /> {t("installationGuide")}
          </a>
        ) : (
          <a href={download?.href ?? SITE_LINKS.studio} aria-label={t("downloadAction")}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
              <path d="M2 2h9.25v9.25H2zm10.75 0H22v9.25h-9.25zM2 12.75h9.25V22H2zm10.75 0H22V22h-9.25z" />
            </svg>
            {t("downloadWindows")} <small>x64</small>
          </a>
        )}
        {download?.macosHref && (
          <a href={download.macosHref} aria-label={t("downloadMacAction")}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
              <path d="M15.6 1.3c.2 2.4-1.6 4.8-4 4.8-.2-2.2 1.9-4.6 4-4.8ZM20.3 8.8a4.76 4.76 0 0 0 .6 8.4c-.5 1.5-2.5 5.3-4.6 5.3-1.5 0-2.1-1-4.2-1-1.9 0-2.5 1-4.1 1-2.6 0-5.3-6.1-5.3-9.6 0-3.8 2.3-6.2 5.5-6.2 1.7 0 3 1.1 4 1.1s2.6-1.3 4.6-1.1a5.13 5.13 0 0 1 3.5 2.1Z" />
            </svg>
            {t("downloadMac")} <small>Apple Silicon</small>
          </a>
        )}
      </div>
      <div className="download-meta">
        {download && (
          <a
            href={download.docsUrls[i18n.language === "en" ? "en" : "zh-CN"]}
            aria-label={t("studioReleaseNotes", { version: download.version })}
          >
            {t("releaseShort", { version: download.version })} <ArrowUpRight aria-hidden="true" />
          </a>
        )}
        {download?.githubRelease && (
          <a href={download.githubRelease}>
            {t("githubDownload")} <ArrowUpRight aria-hidden="true" />
          </a>
        )}
        <a href={SITE_LINKS.store}>{t("browseStore")} <ArrowRight aria-hidden="true" /></a>
      </div>
      {release.state === "missing" && <p className="release-note">{t("packageUnavailable")}</p>}
    </div>
  );
}
