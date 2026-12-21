import type { ReactNode } from "react";
import "#/styles/facts.css";

/** A value with what it is, such as a beatmap's BPM, in a `<dl className="facts">`. */
export const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="fact">
    <dt>{name}</dt>
    <dd>{children}</dd>
  </div>
);
