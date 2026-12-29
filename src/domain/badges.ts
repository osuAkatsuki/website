/** The badges of our teams, in the order in which the team page has them. */
export const teamBadges = {
  directors: 30,
  developers: 2,
  communityManagers: 97,
  accountManagers: 32,
  communitySupport: 99,
  designers: 101,
  nominationQuality: 100,
  beatmapNominators: 53,
  socialMediaManagers: 86,
  scorewatch: 104,
  eventManagers: 78,
  specialThanks: 42,
} as const;

/** Everybody with Akatsuki+ has it. */
export const premiumBadge = 59;

/** Classes of Font Awesome, such as "fa-spin", and the words that Semantic UI's icons are made of, such as "heart". */
const iconClass = /^(?:fa[brs]?|fa-[a-z\d-]+|[a-z][a-z\d]*)$/;

/** Returns the classes of an icon that a player entered, such as "fa-solid fa-heart" or "angle double right". */
export const iconClasses = (entered: string): string =>
  entered
    .split(/\s+/)
    .filter((name) => iconClass.test(name))
    .join(" ");
