import type { Range } from "#/domain/searches";
import { type CSSProperties, type PointerEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import "./RangeSlider.css";

type Thumb = keyof Range;

interface RangeSliderProps {
  chosen: Range;
  /** Where it ends. A range that goes up to there has no upper limit. */
  most: number;
  step: number;
  label: (value: number) => string;
  names: { both: string; min: string; max: string };
  /** The colours of the track, from its start to its end */
  colours: readonly string[];
  /** Is called when a thumb is let go or stops, and not for everything on the way there. */
  onChoose: (range: Range) => void;
}

/** How long a thumb that's moved without a pointer has to stay, in milliseconds */
const pause = 300;

const areSame = (one: Range, other: Range) => one.min === other.min && one.max === other.max;

/** Thumbs stop at each other. */
const moved = (range: Range, thumb: Thumb, to: number): Range =>
  thumb === "min" ? { ...range, min: Math.min(to, range.max) } : { ...range, max: Math.max(to, range.min) };

/** Returns nothing if both are at the same place and pressed there. Then the way that they're dragged decides. */
const nearestThumb = ({ min, max }: Range, to: number): Thumb | undefined => {
  if (min === max && to === min) return undefined;
  return to - min < max - to ? "min" : "max";
};

/** Half of a thumb's width, by which the track is shorter than the slider on both sides. */
const inset = 9;

const valueAt = ({ currentTarget, clientX }: PointerEvent<HTMLElement>, most: number, step: number) => {
  const { left, width } = currentTarget.getBoundingClientRect();
  const share = Math.min(Math.max((clientX - left - inset) / (width - 2 * inset), 0), 1);
  return Number((Math.round((share * most) / step) * step).toFixed(1));
};

/**
 * A slider with a thumb for each end of a range. Pressing anywhere on it moves the nearest one there.
 * Browsers only have sliders with one thumb, so it has two of them, for the keyboard and for screen readers.
 */
export const RangeSlider = ({ chosen, most, step, label, names, colours, onChoose }: RangeSliderProps) => {
  const [range, setRange] = useState(chosen);
  const [lastChosen, setLastChosen] = useState(chosen);
  const isPressed = useRef(false);
  const dragged = useRef<Thumb>(undefined);
  const minInput = useRef<HTMLInputElement>(null);
  const maxInput = useRef<HTMLInputElement>(null);
  // It can also change without the slider, such as by going back.
  if (!areSame(chosen, lastChosen)) {
    setLastChosen(chosen);
    setRange(chosen);
  }

  const choose = (next: Range) => {
    if (!areSame(next, chosen)) onChoose(next);
  };
  // The keyboard and screen readers change it step by step, and some of them don't say when they're done.
  const chooseAfterPause = useEffectEvent(() => {
    if (!isPressed.current) choose(range);
  });
  useEffect(() => {
    const timer = setTimeout(() => {
      chooseAfterPause();
    }, pause);
    return () => {
      clearTimeout(timer);
    };
  }, [range]);

  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!isPressed.current) return range;
    const to = valueAt(event, most, step);
    dragged.current ??= nearestThumb(range, to);
    if (!dragged.current) return range;
    const input = dragged.current === "min" ? minInput : maxInput;
    input.current?.focus({ preventScroll: true });
    const next = moved(range, dragged.current, to);
    setRange(next);
    return next;
  };
  const letGo = () => {
    isPressed.current = false;
    dragged.current = undefined;
  };
  // Browsers don't always say when the button is let go, such as above their developer tools.
  const letGoUnnoticed = () => {
    if (!isPressed.current) return;
    letGo();
    choose(range);
  };

  const attributesOf = (thumb: Thumb) => ({
    type: "range",
    min: 0,
    max: most,
    step,
    value: range[thumb],
    "aria-valuetext": label(range[thumb]),
    onChange: (event: { target: HTMLInputElement }) => {
      setRange(moved(range, thumb, event.target.valueAsNumber));
    },
  });
  const style = {
    "--from": range.min / most,
    "--to": range.max / most,
    "--colours": `linear-gradient(90deg, ${colours.join(", ")})`,
  } as CSSProperties;
  return (
    <div className="range-slider" role="group" aria-label={names.both}>
      <span className="range-slider-value">{label(range.min)}</span>
      <div
        className="range-slider-track"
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
          const last = drag(event);
          letGo();
          choose(last);
        }}
        onPointerCancel={() => {
          // The finger scrolls the page instead.
          letGo();
          setRange(chosen);
        }}
      >
        <input ref={minInput} aria-label={names.min} {...attributesOf("min")} />
        <input ref={maxInput} aria-label={names.max} {...attributesOf("max")} />
      </div>
      <span className="range-slider-value">{label(range.max)}</span>
    </div>
  );
};
