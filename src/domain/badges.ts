/** The badges of our teams, in the order in which the team page has them. */
export const teamBadges = {
  productManagement: 30,
  productDevelopment: 2,
  communityManagement: 97,
  communitySupport: 99,
  nominationQuality: 100,
  beatmapNomination: 53,
  socialMedia: 86,
  specialThanks: 42,
} as const;

/** Everybody with Akatsuki+ has it. */
export const premiumBadge = 59;

/** Classes of Font Awesome, such as "fa-spin", and the words that Semantic UI's icons are made of, such as "heart". */
const iconClass = /^(?:fa[brs]?|fa-[a-z\d-]+|[a-z][a-z\d]*)$/;

/** What makes other things than icons out of Semantic UI's words: "ui active page dimmer" covers the whole page. */
const isForIcons = (name: string) => iconClass.test(name) && name !== "ui";

/** Returns the classes of an icon that a player entered, such as "fa-solid fa-heart" or "angle double right". */
export const iconClasses = (entered: string): string => entered.split(/\s+/).filter(isForIcons).join(" ");
