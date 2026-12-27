import type { CSSProperties } from "react";
import "./Confetti.css";

const colours = ["#387efc", "#c940fd", "#8b7cff", "#4ade80", "#f5c451", "#f87171"];

/** Returns a number from 0 to 1 that looks random, but is the same on the server and in the browser. */
const scattered = (piece: number, property: number): number => {
  const value = Math.sin(piece * 12.9898 + property * 78.233) * 43758.5453;
  return Math.round((value - Math.floor(value)) * 1000) / 1000;
};

const pieces = Array.from({ length: 80 }, (_, piece) => ({
  "--side": piece % 2 === 0 ? 1 : -1,
  "--reach": scattered(piece, 1),
  "--height": scattered(piece, 2),
  "--turns": scattered(piece, 3),
  "--delay": scattered(piece, 4),
  "--colour": colours[Math.floor(piece / 2) % colours.length],
}));

/** Flies in from both sides once, when a page opens, and falls down. */
export const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {pieces.map((piece, index) => (
      <span key={index} style={piece as CSSProperties} />
    ))}
  </div>
);
