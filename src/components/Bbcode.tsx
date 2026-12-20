import { type MouseEvent, useEffect, useRef } from "react";
import { TrustedHtml } from "./TrustedHtml";
import "./Bbcode.css";

const boxButton = ".bbcode-box-btn";

/** Opens or closes the box that somebody clicked on. */
const toggleBox = ({ target }: MouseEvent) => {
  const button = target instanceof Element && target.closest(boxButton);
  if (!button) return;
  const closed = button.nextElementSibling?.classList.toggle("bbcode-hidden") ?? true;
  const icon = button.querySelector(".bbcode-box-icon");
  icon?.classList.toggle("fa-angle-right", closed);
  icon?.classList.toggle("fa-angle-down", !closed);
  button.setAttribute("aria-expanded", String(!closed));
};

/** What a player wrote with BBCode, after the API made HTML of it. */
export const Bbcode = ({ html }: { html: string }) => {
  const container = useRef<HTMLDivElement>(null);

  // The API's HTML doesn't say it.
  useEffect(() => {
    for (const button of container.current?.querySelectorAll(boxButton) ?? []) {
      button.setAttribute("aria-expanded", "false");
    }
  }, [html]);

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- the buttons in it are what people click or press
    <div ref={container} onClick={toggleBox}>
      <TrustedHtml html={html} />
    </div>
  );
};
