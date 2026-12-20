import type { ReactNode } from "react";
import "./Section.css";

interface SectionProps {
  title: ReactNode;
  className?: string;
  children: ReactNode;
}

/** A part of the profile with a heading. */
export const Section = ({ title, className = "", children }: SectionProps) => (
  <div className={`ui ${className} segment sui`}>
    <div className="header-top">
      <h2 className="ui header">{title}</h2>
    </div>
    {children}
  </div>
);
