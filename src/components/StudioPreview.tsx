import {
  Bot, CircleCheck, Clapperboard, Film, FolderOpen, LayoutDashboard,
  ListVideo, Maximize2, Play, Video, Workflow,
} from "lucide-react";
import { FilmPlayer } from "@/components/FilmPlayer";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/i18n/react";
import { filmAsset } from "@/lib/films";

const entries = [
  {
    id: "bot", label: "Bot", icon: Bot, illustration: BotExample,
    description: "botDescription", screenshot: "conversation", imageAlt: "botImageAlt", width: 1120, height: 780,
  },
  {
    id: "workflow", label: "Workflow", icon: Workflow, illustration: WorkflowExample,
    description: "flowDescription", screenshot: "workflow-result", imageAlt: "flowImageAlt", width: 1120, height: 260,
  },
  {
    id: "kanban", label: "Kanban", icon: LayoutDashboard, illustration: KanbanExample,
    description: "boardDescription", screenshot: "kanban", imageAlt: "boardImageAlt", width: 1390, height: 380,
  },
] as const;
type Entry = (typeof entries)[number];

export function StudioPreview() {
  const { t } = useTranslation();
  return (
    <section className="preview-section" id="studio" tabIndex={-1} aria-label={t("studioTitle")}>
      <Tabs defaultValue="bot" className="site-container preview-layout">
        <div className="preview-intro">
          <p className="eyebrow">{t("previewLabel")}</p>
          <h2>{t("previewTitle")}</h2>
          <TabsList aria-label={t("demoTabsLabel")} className="entry-tabs">
            {entries.map(({ id, label, icon: Icon }) => (
              <TabsTrigger key={id} value={id}>
                <Icon aria-hidden="true" /> {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {entries.map((entry) => (
          <TabsContent key={entry.id} value={entry.id} className="entry-panel">
            <div className="entry-copy">
              <p>{t(entry.description)}</p>
              <StudioScreenshot entry={entry} />
            </div>
            <div className="sample-window">
              <div className="sample-bar">
                <strong><Clapperboard aria-hidden="true" />{t("sampleName")}</strong>
                <span>{t("demoNotice")}</span>
              </div>
              <entry.illustration />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

function BotExample() {
  const { t } = useTranslation();
  return (
    <div className="bot-sample">
      <p className="user-message">{t("sampleQuestion")}</p>
      <div className="assistant-message">
        <span className="assistant-icon"><Bot aria-hidden="true" /></span>
        <div>
          <strong>{t("sampleAssistant")}</strong>
          <p>{t("sampleAnswer")}</p>
          <FilmPlayer id="bot">
            <button type="button" className="sample-result">
              <span className="poster" data-film="bot">
                <img src={filmAsset("bot", "webp")} width="96" height="72" loading="lazy" alt="" />
              </span>
              <span>{t("sampleFilm")} <small>MP4 · 0:18</small></span>
              <Play aria-hidden="true" />
            </button>
          </FilmPlayer>
        </div>
      </div>
    </div>
  );
}

function WorkflowExample() {
  const { t } = useTranslation();
  return (
    <div className="flow-sample">
      <strong><Video aria-hidden="true" /> {t("flowOperation")}</strong>
      <ol>
        {([
          [ListVideo, "flowInput"],
          [Film, "flowRender"],
          [FolderOpen, "flowResult"],
        ] as const).map(([Icon, step]) => (
          <li key={step}>
            <Icon aria-hidden="true" />
            {t(step)}
            <CircleCheck aria-hidden="true" />
          </li>
        ))}
      </ol>
      <p>{t("flowOutput")}</p>
    </div>
  );
}

function KanbanExample() {
  const { t } = useTranslation();
  return (
    <div className="board-sample">
      <strong><FolderOpen aria-hidden="true" /> {t("boardTitleLabel")}</strong>
      <ul>
        {(["bot", "flow", "board"] as const).map((id) => (
          <li key={id}>
            <FilmPlayer id={id}>
              <button type="button">
                <span className="poster" data-film={id}>
                  <img src={filmAsset(id, "webp")} loading="lazy" width="170" height="140" alt="" />
                  <span className="runtime"><Play aria-hidden="true" /> 0:18</span>
                </span>
                {t(`${id}Title`)}
              </button>
            </FilmPlayer>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StudioScreenshot({ entry }: { entry: Entry }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "en" ? "en" : "zh-cn";
  const title = t("screenshotTitle", { type: entry.label });
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="text-link" aria-label={title}>
          <Maximize2 aria-hidden="true" /> {t("viewScreenshot")}
        </button>
      </DialogTrigger>
      <DialogContent className="screenshot-dialog">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{t(entry.imageAlt)}</DialogDescription>
        </DialogHeader>
        <img
          src={`${import.meta.env.BASE_URL}studio/${locale}/${entry.screenshot}.webp`}
          alt={t(entry.imageAlt)}
          width={entry.width}
          height={entry.height}
        />
      </DialogContent>
    </Dialog>
  );
}
