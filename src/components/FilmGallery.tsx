import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { FilmPlayer } from "@/components/FilmPlayer";
import { useTranslation } from "@/i18n/react";
import { filmAsset, films } from "@/lib/films";

const episodes = films.slice(1);

export function FilmGallery() {
  const { t } = useTranslation();
  const strip = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const list = strip.current!;
    function measure() {
      const start = list.scrollLeft < 2;
      const end = list.scrollWidth - list.clientWidth - list.scrollLeft < 2;
      setEdges((previous) => previous.start === start && previous.end === end ? previous : { start, end });
    }
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(list);
    list.addEventListener("scroll", measure);
    measure();
    return () => {
      list.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, []);

  function scroll(direction: number) {
    const list = strip.current!;
    const stride = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
    const count = Math.max(1, Math.round(list.clientWidth / stride));
    list.scrollBy({ left: direction * count * stride });
  }

  return (
    <section className="site-container gallery" id="films" tabIndex={-1} aria-labelledby="films-title">
      <div className="section-head">
        <h2 id="films-title">{t("filmsTitle")}</h2>
        <div className="arrow-pair">
          <button type="button" aria-label={t("previousGroup")} disabled={edges.start} onClick={() => scroll(-1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label={t("nextGroup")} disabled={edges.end} onClick={() => scroll(1)}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul ref={strip} className="film-strip">
        {episodes.map(({ id, title, description }) => (
          <li key={id}>
            <FilmPlayer id={id}>
              <button className="film-card" type="button">
                <span className="poster" data-film={id}>
                  <img src={filmAsset(id, "webp")} loading="lazy" width="420" height="320" alt="" />
                  <span className="runtime"><Play aria-hidden="true" /> 0:18</span>
                </span>
                <strong>{t(title)}</strong>
                <span className="summary">{t(description)}</span>
              </button>
            </FilmPlayer>
          </li>
        ))}
      </ul>
    </section>
  );
}
