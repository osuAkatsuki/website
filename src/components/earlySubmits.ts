import { useHydrated } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

/**
 * A script for the beginning of the page. If somebody submits a form before ours are there, it keeps what they entered
 * and shows that it's loading. `useEarlySubmit` goes on from there.
 */
export const earlySubmitsScript = `
  document.addEventListener("submit", (event) => {
    const { dataset, classList } = event.target;
    if (dataset.hydrated !== "false") return;
    event.preventDefault();
    dataset.submitted = "early";
    classList.add("loading");
  }, true);
`;

/** Submits a form that was submitted before our scripts were there. It needs this `ref` and `data-hydrated`. */
export const useEarlySubmit = () => {
  const form = useRef<HTMLFormElement>(null);
  const hydrated = useHydrated();
  useEffect(() => {
    if (!hydrated || form.current?.dataset["submitted"] !== "early") return;
    delete form.current.dataset["submitted"];
    form.current.classList.remove("loading");
    form.current.requestSubmit();
  }, [hydrated]);
  return { ref: form, "data-hydrated": hydrated };
};
