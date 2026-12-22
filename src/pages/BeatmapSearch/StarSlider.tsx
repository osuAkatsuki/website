import { mostStars, type StarRange } from "#/domain/searches";
import { type CSSProperties, type PointerEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import { starColourOnCards } from "#/domain/starRatings";
import { useI18n } from "#/i18n/I18n";
import "./StarSlider.css";

type Thumb = keyof StarRange;

interface StarSliderProps {
  chosen: StarRange;
  /** Is called when a thumb is let go or stops, and not for everything on the way there. */
  onChoose: (stars: StarRange) => void;
}

const step = 0.1;

/** How long a thumb that's moved without a pointer has to stay, in milliseconds */
const pause = 300;

const label = (stars: number) => `${stars === mostStars ? `${mostStars}+` : stars.toFixed(1)}★`;

const areSame = (one: StarRange, other: StarRange) => one.min === other.min && one.max === other.max;

/** Thumbs stop at each other. */
const moved = (stars: StarRange, thumb: Thumb, to: number): StarRange =>
  thumb === "min" ? { ...stars, min: Math.min(to, stars.max) } : { ...stars, max: Math.max(to, stars.min) };

/** Returns nothing if both are at the same place and pressed there. Then the way that they're dragged decides. */
const nearestThumb = ({ min, max }: StarRange, to: number): Thumb | undefined => {
  if (min === max && to === min) return undefined;
  return to - min < max - to ? "min" : "max";
};

/** Half of a thumb's width, by which the track is shorter than the slider on both sides. */
const inset = 9;

const starsAt = ({ currentTarget, clientX }: PointerEvent<HTMLElement>) => {
  const { left, width } = currentTarget.getBoundingClientRect();
  const share = Math.min(Math.max((clientX - left - inset) / (width - 2 * inset), 0), 1);
  return Number((Math.round((share * mostStars) / step) * step).toFixed(1));
};

const colours = Array.from({ length: mostStars + 1 }, (_, stars) => starColourOnCards(Math.max(stars, step)));

/**
 * A slider with a thumb for the fewest stars and one for the most. Pressing anywhere on it moves the nearest one there.
 * Browsers only have sliders with one thumb, so it has two of them, for the keyboard and for screen readers.
 */
export const StarSlider = ({ chosen, onChoose }: StarSliderProps) => {
  const { t } = useI18n();
  const [stars, setStars] = useState(chosen);
  const [lastChosen, setLastChosen] = useState(chosen);
  const isPressed = useRef(false);
  const dragged = useRef<Thumb>(undefined);
  const minInput = useRef<HTMLInputElement>(null);
  const maxInput = useRef<HTMLInputElement>(null);
  // It can also change without the slider, such as by going back.
  if (!areSame(chosen, lastChosen)) {
    setLastChosen(chosen);
    setStars(chosen);
  }

  const choose = (range: StarRange) => {
    if (!areSame(range, chosen)) onChoose(range);
  };
  // The keyboard and screen readers change it step by step, and some of them don't say when they're done.
  const chooseAfterPause = useEffectEvent(() => {
    if (!isPressed.current) choose(stars);
  });
  useEffect(() => {
    const timer = setTimeout(() => {
      chooseAfterPause();
    }, pause);
    return () => {
      clearTimeout(timer);
    };
  }, [stars]);

  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!isPressed.current) return stars;
    const to = starsAt(event);
    dragged.current ??= nearestThumb(stars, to);
    if (!dragged.current) return stars;
    const input = dragged.current === "min" ? minInput : maxInput;
    input.current?.focus({ preventScroll: true });
    const range = moved(stars, dragged.current, to);
    setStars(range);
    return range;
  };
  const letGo = () => {
    isPressed.current = false;
    dragged.current = undefined;
  };
  // Browsers don't always say when the button is let go, such as above their developer tools.
  const letGoUnnoticed = () => {
    if (!isPressed.current) return;
    letGo();
    choose(stars);
  };

  const attributesOf = (thumb: Thumb) => ({
    type: "range",
    min: 0,
    max: mostStars,
    step,
    value: stars[thumb],
    "aria-valuetext": label(stars[thumb]),
    onChange: (event: { target: HTMLInputElement }) => {
      setStars(moved(stars, thumb, event.target.valueAsNumber));
    },
  });
  const style = {
    "--from": stars.min / mostStars,
    "--to": stars.max / mostStars,
    "--colours": `linear-gradient(90deg, ${colours.join(", ")})`,
  } as CSSProperties;
  return (
    <div className="star-slider" role="group" aria-label={t("Star Difficulty")}>
      <span className="star-slider-value">{label(stars.min)}</span>
      <div
        className="star-slider-track"
        style={style}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          // Otherwise the browser would focus what's under the pointer, and not the thumb.
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          isPressed.current = true;
          drag(event);
        }}
        onPointerMove={(event) => {
          if (event.buttons === 0) letGoUnnoticed();
          else drag(event);
        }}
        onLostPointerCapture={letGoUnnoticed}
        onPointerUp={(event) => {
          if (!isPressed.current) return;
          // What was dragged last may not be rendered yet, so it counts where the pointer is now.
          const range = drag(event);
          letGo();
          choose(range);
        }}
        onPointerCancel={() => {
          // The finger scrolls the page instead.
          letGo();
          setStars(chosen);
        }}
      >
        <input ref={minInput} aria-label={t("Fewest stars")} {...attributesOf("min")} />
        <input ref={maxInput} aria-label={t("Most stars")} {...attributesOf("max")} />
      </div>
      <span className="star-slider-value">{label(stars.max)}</span>
    </div>
  );
};
