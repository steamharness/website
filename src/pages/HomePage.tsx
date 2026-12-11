import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  FileCheck2,
  FolderOpen,
  GitFork,
  ListTree,
  PanelsTopLeft,
  Store,
  Terminal,
} from "lucide-react";
import { HeroSection } from "@/components/HeroSection";
import { useTranslation } from "@/i18n/react";
import { docsPage, loadStudioDownload, SITE_LINKS, type StudioReleaseStatus } from "@/lib/links";

const steps = [
  {
    icon: FolderOpen,
    title: "stepOpen",
    body: "stepOpenBody",
    link: "stepOpenLink",
    guide: "guides/studio/create-import",
  },
  {
    icon: PanelsTopLeft,
    title: "stepRun",
    body: "stepRunBody",
    link: "stepRunLink",
    guide: "guides/studio/run-debug",
  },
  {
    icon: ListTree,
    title: "stepTrace",
    body: "stepTraceBody",
    link: "stepTraceLink",
    guide: "guides/studio/run-debug",
    anchor: { zh: "阅读-trace", en: "read-trace" },
  },
] as const;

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
      <RunGuide />
      <StoreSection />
      <Resources />
    </main>
  );
}

function RunGuide() {
  const { t, i18n } = useTranslation();
  return (
    <section className="site-container section-block" id="product" aria-labelledby="run-title">
      <div className="section-head">
        <h2 id="run-title">{t("runTitle")}</h2>
        <a className="text-link" href={docsPage(i18n.language, "guides/quickstart")}>
          {t("quickstart")}
          <ArrowRight aria-hidden="true" />
        </a>
      </div>
      <ol className="guide-grid">
        {steps.map(({ icon: Icon, ...step }) => {
          const url = new URL(docsPage(i18n.language, step.guide));
          if ("anchor" in step) url.hash = i18n.language === "en" ? step.anchor.en : step.anchor.zh;
          return (
            <li key={step.title}>
              <span className="guide-icon">
                <Icon aria-hidden="true" />
              </span>
              <h3>{t(step.title)}</h3>
              <p>{t(step.body)}</p>
              <a className="text-link" href={url.href}>
                {t(step.link)}
                <ArrowRight aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function StoreSection() {
  const { t, i18n } = useTranslation();
  return (
    <section className="store-section" id="ecosystem" aria-labelledby="store-title">
      <div className="site-container store-layout">
        <div className="store-intro">
          <span className="product-label">
            <Store aria-hidden="true" />
            SteamHarness Store
          </span>
          <h2 id="store-title">{t("storeTitle")}</h2>
          <p>{t("storeLead")}</p>
          <a className="text-link" href={SITE_LINKS.store}>
            {t("storeCatalog")}
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
        <div className="publication-steps">
          <h3>{t("publishTitle")}</h3>
          <p>{t("publishLead")}</p>
          <ol>
            <li>
              <FileCheck2 aria-hidden="true" />
              <div>
                <strong>{t("listingReview")}</strong>
                <span>{t("listingReviewBody")}</span>
              </div>
            </li>
            <li>
              <Braces aria-hidden="true" />
              <div>
                <strong>{t("codeReview")}</strong>
                <span>{t("codeReviewBody")}</span>
              </div>
            </li>
          </ol>
          <a className="text-link" href={docsPage(i18n.language, "enhanced/store/publishing")}>
            {t("publishGuide")}
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Resources() {
  const { t, i18n } = useTranslation();
  const resources = [
    {
      title: "studioGuide",
      body: "studioGuideBody",
      icon: BookOpen,
      href: docsPage(i18n.language, "guides/studio/overview"),
    },
    {
      title: "cliGuide",
      body: "cliGuideBody",
      icon: Terminal,
      href: docsPage(i18n.language, "cli/overview"),
    },
    { title: "sourceTitle", body: "sourceBody", icon: GitFork, href: SITE_LINKS.repository },
  ] as const;
  return (
    <section
      className="site-container section-block resources"
      id="resources"
      aria-labelledby="resources-title"
    >
      <h2 id="resources-title">{t("resourcesTitle")}</h2>
      <div className="resource-grid">
        {resources.map(({ icon: Icon, title, body, href }) => (
          <a key={title} className="resource-link" href={href}>
            <Icon aria-hidden="true" />
            <span>
              <strong>{t(title)}</strong>
              <span>{t(body)}</span>
            </span>
            <ArrowUpRight aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
