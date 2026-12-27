import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, FolderOpen, Github, ListTree, PanelsTopLeft, Terminal } from "lucide-react";
import { FilmGallery } from "@/components/FilmGallery";
import { HeroSection } from "@/components/HeroSection";
import { StudioPreview } from "@/components/StudioPreview";
import { useTranslation } from "@/i18n/react";
import { filmAsset } from "@/lib/films";
import { docsPage, loadStudioDownload, SITE_LINKS, type StudioReleaseStatus } from "@/lib/links";

export function HomePage() {
  const [release, setRelease] = useState<StudioReleaseStatus>({ state: "unknown" });
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    void loadStudioDownload(controller.signal).then((result) => {
      clearTimeout(timer);
      if (!controller.signal.aborted) setRelease(result);
    });
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);
  return (
    <main id="main" tabIndex={-1}>
      <HeroSection release={release} />
      <FilmGallery />
      <StudioPreview />
      <RunGuide />
      <StoreSection />
      <Resources />
    </main>
  );
}

function RunGuide() {
  const { t, i18n } = useTranslation();
  const trace = i18n.language === "en" ? "read-trace" : "阅读-trace";
  const steps = [
    [FolderOpen, "stepOpen", "stepOpenBody", "stepOpenLink", "guides/studio/create-import"],
    [PanelsTopLeft, "stepRun", "stepRunBody", "stepRunLink", "guides/studio/run-debug"],
    [ListTree, "stepTrace", "stepTraceBody", "stepTraceLink", `guides/studio/run-debug#${trace}`],
  ] as const;
  return (
    <section className="site-container section-block" id="product" tabIndex={-1} aria-labelledby="run-title">
      <div className="section-head">
        <h2 id="run-title">{t("runTitle")}</h2>
        <a className="text-link" href={docsPage(i18n.language, "guides/quickstart")}>
          {t("quickstart")} <ArrowRight aria-hidden="true" />
        </a>
      </div>
      <ol className="guide">
        {steps.map(([Icon, title, body, link, guide], index) => (
          <li key={title}>
            <span aria-hidden="true"><Icon />0{index + 1}</span>
            <h3>{t(title)}</h3>
            <p>{t(body)}</p>
            <a className="text-link" href={docsPage(i18n.language, guide)}>
              {t(link)} <ArrowRight aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function StoreSection() {
  const { t, i18n } = useTranslation();
  const anchor = i18n.language === "en" ? "submit-a-project-for-store-review" : "提交商店审核";
  return (
    <section className="store-section" id="ecosystem" tabIndex={-1} aria-labelledby="store-title">
      <div className="site-container store-layout">
        <div>
          <p className="eyebrow">SteamHarness Store</p>
          <h2 id="store-title">{t("storeTitle")}</h2>
          <p>{t("storeLead")}</p>
          <p>{t("publishLead")}</p>
          <div className="store-actions">
            <a className="text-link" href={SITE_LINKS.store}>
              {t("storeCatalog")} <ArrowUpRight aria-hidden="true" />
            </a>
            <a className="text-link" href={docsPage(i18n.language, `guides/studio/assistant#${anchor}`)}>
              {t("publishGuide")} <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <img src={filmAsset("store", "webp")} alt="" width="760" height="660" loading="lazy" />
      </div>
    </section>
  );
}

function Resources() {
  const { t, i18n } = useTranslation();
  const resources = [
    [BookOpen, "studioGuide", "studioGuideBody", docsPage(i18n.language, "guides/studio/overview")],
    [Terminal, "cliGuide", "cliGuideBody", docsPage(i18n.language, "cli/overview")],
    [Github, "sourceTitle", "sourceBody", SITE_LINKS.repository],
  ] as const;
  return (
    <section className="site-container section-block resources" id="resources" tabIndex={-1} aria-labelledby="resources-title">
      <h2 id="resources-title">{t("resourcesTitle")}</h2>
      <ul>
        {resources.map(([Icon, title, body, href]) => (
          <li key={title}>
            <a href={href}>
              <Icon aria-hidden="true" />
              <strong>{t(title)}</strong>
              <span>{t(body)}</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
