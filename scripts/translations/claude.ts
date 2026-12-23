import { execFile, type ExecFileException } from "node:child_process";
import { promisify } from "node:util";
import { z } from "zod/mini";
import type { Language } from "../../src/domain/languages.ts";
import { findMistake, type Translations } from "./files.ts";
import type { Text } from "./texts.ts";

const model = "claude-opus-5-5";
export const attempts = 3;
const timeout = 10 * 60 * 1000;

const instructions = `You translate the website of Akatsuki, a private server for the rhythm game osu!, for players who speak the language you are given.

- Write what a fluent player would write: natural, short and friendly, with the informal form of address if the language has one. Never translate word by word.
- Name things of the game the way the official osu! website does in that language, such as Performance, Circle Size, Combo or Miss. Keep the English word only if that website keeps it too.
- Keep names: Akatsuki, osu!, Discord, Iteki, Bancho, Vanilla, Relax, Autopilot, and what is in <code>.
- A text can be a button, a heading or a label, so keep it about as short as the English one. The files that use it tell you where it is.
- Keep every HTML tag with its attributes, every link and every value exactly as they are. Values are written as {{ name }}, and their order can change.
- Any number can take the place of a value, so choose words that fit all of them.
- You also get the translations that are already there. Use the same words and the same form of address.
- If a text is a changed version of one that was removed, keep the wording of that one's translation where it still fits. People may have corrected it.

What some texts mean:
- "{{ player }} set {{ map }}": a player (first) set a score worth much pp on a map (second). "claimed #1 on": took the first place of the map's leaderboard.
- "First Places" and "High PP": tabs with such scores.
- "Length" and "{{ length }} drain": how long a map is, with and without its breaks. "Passes/Plays": how often it was passed and played.
- "Farmed by {{ share }}" and "Most farmed": how many players get much of their pp from a map. "Style" and "styles": what a map is like to play, such as jumps, streams or tech. "Best match": the maps that fit the chosen styles best come first.
- "Any mods": a button next to NM, HR and DT that shows maps whatever mods they're played with. "Not played yet": only maps that the player has no score on.
- "Mutual": two players are each other's friends. "Unmutual": a button to stop being friends with someone who is your friend too.
- "Closed", "Open" and "Invite Only": whether players can join a clan. "Kick": a button that removes a member.
- "Get": a link that downloads a replay. "Achieved": when a score was set. "Points": the score. "Ranked?": whether it counts for the player's ranking.
- "me!": the heading of what players write about themselves on their profile. "{{ days }}d {{ hours }}h {{ minutes }}m": as short as possible.
- "silenced": can't chat for a while. "restricted": hidden from others. "locked" and "banned": can't log in.
- Texts that start with a space or a dash follow a link.
- Medals are the achievements of osu!. Their names and descriptions are often jokes, so translate them freely and keep them short and fun. Keep the names of songs and artists.

Answer with one translation for each text, in the same order.`;

const answer = z.object({ translations: z.array(z.string()) });

const flagsFor = (instructions: string, answer: z.ZodMiniType) =>
  [
    ["--print", "--model", model, "--system-prompt", instructions],
    ["--json-schema", JSON.stringify(z.toJSONSchema(answer, { target: "draft-07" }))],
    ["--output-format", "json", "--tools", "", "--setting-sources", ""],
    ["--strict-mcp-config", "--no-session-persistence"],
  ].flat();

/** Asks Claude something, and returns the answer in the form that was asked for. */
export const ask = async <T>(
  instructions: string,
  answer: z.ZodMiniType<T>,
  question: object,
): Promise<T> => {
  const flags = flagsFor(instructions, answer);
  const running = promisify(execFile)("claude", flags, { timeout, maxBuffer: Infinity });
  running.child.stdin?.end(JSON.stringify(question));
  const { stdout } = await running.catch((error: unknown) => {
    const { stdout = "", stderr = "" } = error as ExecFileException;
    throw new Error(`claude failed: ${stdout.slice(-500)}${stderr.slice(-500)}`, { cause: error });
  });
  const { structured_output } = JSON.parse(stdout) as { structured_output: unknown };
  return answer.parse(structured_output);
};

interface Batch {
  language: Language;
  texts: readonly Text[];
  existing: Translations;
  /** Translations that nothing uses anymore. One of the texts may be a changed version of them. */
  removed: Translations;
}

/** Has Claude translate the texts, and returns the translations. */
export const translate = async ({ language, texts, existing, removed }: Batch): Promise<Translations> => {
  const translations: Translations = {};
  let left = texts;
  let mistakes: string[] = [];
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const { translations: answers } = await ask(instructions, answer, {
      language: `${language.name} (${language.code})`,
      existing_translations: existing,
      removed_texts: removed,
      mistakes_in_your_last_attempt: mistakes,
      texts: left.map(({ text, file }) => ({ text, used_in: file })),
    });
    if (answers.length !== left.length) {
      mistakes = [`there were ${left.length} texts, but ${answers.length} translations`];
      continue;
    }
    mistakes = [];
    left = left.filter(({ text }, index) => {
      const translation = answers[index] ?? "";
      const mistake = findMistake(text, translation);
      if (mistake === undefined) translations[text] = translation;
      else mistakes.push(`"${text}" as "${translation}": ${mistake}`);
      return mistake !== undefined;
    });
    if (left.length === 0) return translations;
  }
  throw new Error(`no usable translation after ${attempts} attempts:\n${mistakes.join("\n")}`);
};
