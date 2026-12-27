import { useEffect, useRef, useState, type ReactElement } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTranslation } from "@/i18n/react";
import { filmAsset, films, type Film, type FilmId } from "@/lib/films";

export function FilmPlayer({ id, children }: { id: FilmId; children: ReactElement }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      {open && <Playlist initial={id} />}
    </Dialog>
  );
}

function Playlist({ initial }: { initial: FilmId }) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(() => films.findIndex((film) => film.id === initial));
  // Choose once, so rotating a phone during playback never restarts a film.
  const [portrait] = useState(() => matchMedia("(max-width: 820px) and (orientation: portrait)").matches);
  const film = films[index];
  function move(step: number) {
    setIndex((value) => (value + step + films.length) % films.length);
  }
  return (
    <DialogContent className="film-dialog" data-portrait={portrait}>
      <DialogTitle className="film-heading" aria-live="polite" aria-atomic="true">
        <span>{index + 1} / {films.length}</span>
        {t(film.title)}
      </DialogTitle>
      <Clip key={film.id} film={film} portrait={portrait} />
      <div className="film-controls">
        <DialogDescription>
          {t(film.description)} <span>{t("filmNotice")}</span>
        </DialogDescription>
        <div className="arrow-pair">
          <button type="button" aria-label={t("previousFilm")} onClick={() => move(-1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label={t("nextFilm")} onClick={() => move(1)}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </DialogContent>
  );
}

function Clip({ film, portrait }: { film: Film; portrait: boolean }) {
  const { t, i18n } = useTranslation();
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const pauseWhenHidden = () => {
      if (document.hidden) player.pause();
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause();
    });
    observer?.observe(player);
    return () => {
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      observer?.disconnect();
      if (!player.isConnected) player.pause();
    };
  }, [failed]);

  if (failed) {
    return (
      <div role="alert" className="film-error">
        <p>{t("filmError")}</p>
        <a className="text-link" href={filmAsset(film.id, "mp4", !portrait)} target="_blank" rel="noreferrer">
          {t("openOtherFormat")} <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    );
  }
  return (
    <video
      ref={video}
      src={filmAsset(film.id, "mp4", portrait)}
      aria-label={t(film.title)}
      autoPlay
      playsInline
      controls
      onError={() => setFailed(true)}
    >
      <track kind="captions" srcLang="en" label="English" src={filmAsset(film.id, "en.vtt")} default={i18n.language === "en"} />
      <track kind="captions" srcLang="zh-CN" label="中文" src={filmAsset(film.id, "zh.vtt")} />
    </video>
  );
}
