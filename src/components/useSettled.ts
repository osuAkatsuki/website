import { useEffect, useState } from "react";

/** Returns what somebody types once they haven't changed it for a while, in milliseconds. Until then, it's the text before. */
export const useSettled = (text: string, pause: number): string => {
  const [settled, setSettled] = useState(text);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSettled(text);
    }, pause);
    return () => {
      clearTimeout(timer);
    };
  }, [text, pause]);
  return settled;
};
