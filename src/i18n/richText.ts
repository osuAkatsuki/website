/** The tags that texts may have. They're ours, so anything else is a mistake. */
const richTags = ["b", "i", "code", "sup", "br", "a", "button"] as const;
type RichTag = (typeof richTags)[number];

export type RichNode =
  | { kind: "text"; text: string }
  | { kind: "value"; name: string }
  | { kind: "element"; tag: RichTag; href?: string; children: RichNode[] };

const token = /<(\/?)([a-z]+)((?:\s[^>]*)?)>|\{\{ (\w+) \}\}/g;

const isRichTag = (tag: string | undefined): tag is RichTag => richTags.some((known) => known === tag);

/** Parses a text such as "Please read our <a href='/doc/tos'>rules</a>, {{ player }}". */
export const parseRichText = (text: string): RichNode[] => {
  const root: RichNode[] = [];
  const open: { tag: RichTag; children: RichNode[] }[] = [];
  const current = () => open.at(-1)?.children ?? root;
  let end = 0;

  for (const match of text.matchAll(token)) {
    const [whole, slash, tag, attributes = "", name] = match;
    if (match.index > end) current().push({ kind: "text", text: text.slice(end, match.index) });
    end = match.index + whole.length;

    if (name !== undefined) {
      current().push({ kind: "value", name });
    } else if (!isRichTag(tag)) {
      throw new Error(`<${tag ?? ""}> isn't allowed in a text: ${text}`);
    } else if (slash) {
      if (open.pop()?.tag !== tag) throw new Error(`</${tag}> closes nothing in a text: ${text}`);
    } else {
      const href = /href=(["'])(.*?)\1/.exec(attributes)?.[2];
      const children: RichNode[] = [];
      current().push({ kind: "element", tag, ...(href !== undefined && { href }), children });
      if (tag !== "br") open.push({ tag, children });
    }
  }
  if (open.length > 0) throw new Error(`<${open.at(-1)?.tag ?? ""}> isn't closed in a text: ${text}`);
  if (end < text.length) root.push({ kind: "text", text: text.slice(end) });
  return root;
};
