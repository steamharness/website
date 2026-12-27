import { useEffect, useRef, useState, type ReactElement, type RefObject } from "react";
import { ArrowUpRight, AudioLines, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTranslation } from "@/i18n/react";
import { filmAsset, films, type Film, type FilmId, type Narration } from "@/lib/films";

export function FilmPlayer({ id, children }: { id: FilmId; children: ReactElement }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      {open && <Playlist initial={id} />}
    </Dialog>
  );
}

interface Playback {
  narration: Narration;
  captions: Narration | null;
  resumeAt: number;
  autoPlay: boolean;
  muted: boolean;
  volume: number;
  rate: number;
}

function Playlist({ initial }: { initial: FilmId }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language === "en" ? "en" : "zh";
  const video = useRef<HTMLVideoElement>(null);
  const [playback, setPlayback] = useState<Playback>({
    narration: language, captions: language, resumeAt: 0, autoPlay: true, muted: false, volume: 1, rate: 1,
  });
  const [index, setIndex] = useState(() => films.findIndex((film) => film.id === initial));
  // Choose once, so rotating a phone during playback never restarts a film.
  const [portrait] = useState(() => matchMedia("(max-width: 820px) and (orientation: portrait)").matches);
  const film = films[index];

  function switchAudio(narration: Narration, restart = false) {
    const player = video.current;
    // A second language selection can arrive before the previous source has loaded.
    if (!player || player.readyState === 0) {
      setPlayback({
        ...playback, narration,
        resumeAt: restart ? 0 : playback.resumeAt,
        autoPlay: restart || playback.autoPlay,
      });
      return;
    }
    const track = Array.from(player.textTracks).find((item) => item.mode === "showing");
    setPlayback({
      narration,
      captions: track ? (track.language === "en" ? "en" : "zh") : null,
      resumeAt: restart || player.ended ? 0 : player.currentTime,
      autoPlay: restart || !player.paused,
      muted: player.muted,
      volume: player.volume,
      rate: player.playbackRate,
    });
  }

  function move(step: number) {
    switchAudio(playback.narration, true);
    setIndex((value) => (value + step + films.length) % films.length);
  }
  return (
    <DialogContent className="film-dialog" data-portrait={portrait}>
      <div className="film-header">
        <DialogTitle className="film-heading" aria-live="polite" aria-atomic="true">
          <span>{index + 1} / {films.length}</span>
          {t(film.title)}
        </DialogTitle>
        <label className="narration-picker">
          <AudioLines aria-hidden="true" />
          <select
            value={playback.narration}
            aria-label={t("narrationLanguage")}
            onChange={(event) => switchAudio(event.target.value === "en" ? "en" : "zh")}
          >
            <option value="zh" lang="zh-CN">中文</option>
            <option value="en" lang="en">English</option>
          </select>
        </label>
      </div>
      <Clip key={film.id + playback.narration} film={film} portrait={portrait} video={video} playback={playback} />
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

interface ClipProps {
  film: Film;
  portrait: boolean;
  video: RefObject<HTMLVideoElement | null>;
  playback: Playback;
}

function Clip({ film, portrait, video, playback }: ClipProps) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const { narration, captions } = playback;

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
  }, [failed, video]);

  if (failed) {
    return (
      <div role="alert" className="film-error">
        <p>{t("filmError")}</p>
        <a className="text-link" href={filmAsset(film.id, "mp4", !portrait, narration)} target="_blank" rel="noreferrer">
          {t("openOtherFormat")} <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    );
  }
  return (
    <video
      ref={video}
      src={filmAsset(film.id, "mp4", portrait, narration)}
      aria-label={t(film.title)}
      autoPlay={playback.autoPlay}
      muted={playback.muted}
      onLoadedMetadata={({ currentTarget }) => {
        if (playback.resumeAt > 0) currentTarget.currentTime = playback.resumeAt;
        currentTarget.playbackRate = playback.rate;
        currentTarget.volume = playback.volume;
      }}
      playsInline
      controls
      onError={() => setFailed(true)}
    >
      <track kind="captions" srcLang="en" label="English" src={filmAsset(film.id, "en.vtt", false, narration)} default={captions === "en"} />
      <track kind="captions" srcLang="zh-CN" label="中文" src={filmAsset(film.id, "zh.vtt", false, narration)} default={captions === "zh"} />
    </video>
  );
}
