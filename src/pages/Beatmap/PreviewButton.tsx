import { useRef, useState } from "react";
import { previewUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";

/** Plays a part of a beatmapset's music. */
export const PreviewButton = ({ beatmapsetId }: { beatmapsetId: number }) => {
  const { t } = useI18n();
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (playing) {
      element.pause();
      return;
    }
    element.volume = 0.2;
    element.play().catch(() => {
      // Some beatmapsets have no preview.
      setPlaying(false);
    });
  };

  return (
    <button type="button" className="ui purple labeled icon button" onClick={toggle}>
      <i className={`fa-solid ${playing ? "fa-pause" : "fa-play"} icon`} />
      {playing ? t("Pause Audio") : t("Preview Audio")}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- it's music */}
      <audio
        ref={audio}
        src={previewUrl(beatmapsetId)}
        preload="metadata"
        onPlaying={() => {
          setPlaying(true);
        }}
        onPause={() => {
          setPlaying(false);
        }}
      />
    </button>
  );
};
