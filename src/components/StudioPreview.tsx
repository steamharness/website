import {
  Bot,
  Boxes,
  Check,
  CircleCheck,
  FileText,
  Folder,
  ListChecks,
  Maximize2,
  Monitor,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/i18n/react";

const entries = [
  {
    id: "bot",
    label: "Bot",
    icon: Bot,
    screenshot: "conversation",
    description: "botDescription",
    imageAlt: "botImageAlt",
    width: 1120,
    height: 780,
  },
  {
    id: "workflow",
    label: "Workflow",
    icon: Workflow,
    screenshot: "workflow-result",
    description: "flowDescription",
    imageAlt: "flowImageAlt",
    width: 1120,
    height: 260,
  },
  {
    id: "kanban",
    label: "Kanban",
    icon: Boxes,
    screenshot: "kanban",
    description: "boardDescription",
    imageAlt: "boardImageAlt",
    width: 1390,
    height: 380,
  },
] as const;
type PreviewEntry = (typeof entries)[number];

export function StudioPreview() {
  const { t } = useTranslation();
  return (
    <section className="preview-stage" id="studio" aria-label={t("studioTitle")}>
      <div className="preview-window">
        <div className="window-bar">
          <div>
            <Monitor aria-hidden="true" />
            <span>Studio</span>
            <span className="window-divider" aria-hidden="true">
              /
            </span>
            <strong>{t("sampleName")}</strong>
          </div>
          <span className="sample-label">{t("demoNotice")}</span>
        </div>
        <Tabs defaultValue="bot" className="preview-tabs">
          <TabsList className="entry-tabs" aria-label={t("demoTabsLabel")}>
            {entries.map(({ id, icon: Icon, label }) => (
              <TabsTrigger key={id} value={id}>
                <Icon aria-hidden="true" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {entries.map((entry) => (
            <TabsContent value={entry.id} key={entry.id} className="entry-panel">
              <div className="entry-example">
                {entry.id === "bot" && <BotExample />}
                {entry.id === "workflow" && <WorkflowExample />}
                {entry.id === "kanban" && <KanbanExample />}
              </div>
              <div className="preview-caption">
                <p>{t(entry.description)}</p>
                <StudioScreenshot entry={entry} />
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}

function BotExample() {
  const { t } = useTranslation();
  return (
    <div className="bot-example">
      <p className="user-message">{t("sampleQuestion")}</p>
      <div className="assistant-message">
        <span className="assistant-icon">
          <Bot aria-hidden="true" />
        </span>
        <div>
          <strong>{t("sampleAssistant")}</strong>
          <p>{t("sampleAnswer")}</p>
          <div className="tool-receipt">
            <FileText aria-hidden="true" />
            <code>release-checklist.md</code>
            <Check aria-hidden="true" />
            <span className="sr-only">{t("fileRead")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkflowExample() {
  const { t } = useTranslation();
  return (
    <div className="flow-example">
      <div className="example-title">
        <Workflow aria-hidden="true" />
        <strong>{t("flowOperation")}</strong>
      </div>
      <ol>
        {(["flowInput", "flowCheck", "flowResult"] as const).map((step) => (
          <li key={step}>
            <CircleCheck aria-hidden="true" />
            {t(step)}
          </li>
        ))}
      </ol>
      <div className="flow-output">
        <ListChecks aria-hidden="true" />
        <span>{t("sampleAnswer")}</span>
      </div>
    </div>
  );
}

function KanbanExample() {
  const { t } = useTranslation();
  const columns = [
    ["boardTodo", "boardTest"],
    ["boardDoing", "boardReview"],
    ["boardDone", "boardNotes"],
  ] as const;
  return (
    <div className="board-example">
      <div className="example-title">
        <Folder aria-hidden="true" />
        <strong>{t("boardTitle")}</strong>
      </div>
      <div className="board-columns">
        {columns.map(([status, task]) => (
          <div key={status} className="board-lane">
            <strong>{t(status)}</strong>
            <p>{t(task)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function StudioScreenshot({ entry }: { entry: PreviewEntry }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "en" ? "en" : "zh-cn";
  const title = t("screenshotTitle", { type: entry.label });
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" aria-label={title}>
          <Maximize2 aria-hidden="true" />
          {t("viewScreenshot")}
        </Button>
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
