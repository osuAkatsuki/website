import { hashKey } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Loading } from "./Loading";
import { useShownWhileLoading } from "./useShownWhileLoading";

interface ChosenPartProps<T> {
  /** What was chosen on the page. */
  choice: T;
  /** Takes the space until it's there for the first time, as in `Loading`. */
  placeholder: ReactNode;
  /** What's there instead if it can't be loaded, as in `Loading`. */
  failed?: ReactNode;
  /** Gets the choice that can be shown already, which is the last one while the new one is loading. */
  children: (shown: T) => ReactNode;
}

/**
 * A part of a page about something that was chosen there, such as the scores in a mode. After another choice it stays,
 * dimmed, until everything about the new one is loaded, and is then replaced in one step.
 */
export const ChosenPart = <T,>({ choice, children, ...loading }: ChosenPartProps<T>) => {
  const [shown, state] = useShownWhileLoading(choice);
  return (
    <div {...state}>
      <Loading resetKey={hashKey([shown])} {...loading}>
        {children(shown)}
      </Loading>
    </div>
  );
};
