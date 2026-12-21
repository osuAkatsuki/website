import { expect, test } from "vitest";
import { accountStateOf, may, mayRename, type Permission } from "./privileges";

test.each([
  [3, "normal"],
  [1, "locked"],
  [2, "restricted"],
  [0, "banned"],
  [1 << 20, "pending"],
  [(1 << 20) | 2, "restricted"],
])("privileges of %d", (privileges, expected) => {
  expect(accountStateOf(privileges)).toBe(expected);
});

const akatsukiPlus: Permission[] = [
  "renameAnytime",
  "haveCustomBadge",
  "haveProfileBackground",
  "haveGifBackground",
  "haveClanBackground",
  "haveAccentColour",
  "havePlusMark",
  "chooseLeaderboardSize",
  "seeFollowers",
];
const staff: Permission[] = ["seeAccountStates", "manageUsers"];

const visitor = null;
const player = { privileges: 3 };
const member = { privileges: 3 | (1 << 2) | (1 << 23) };
const admin = { privileges: 3 | (1 << 3) | (1 << 4) };

test.each(akatsukiPlus)("players with Akatsuki+ may %s", (permission) => {
  expect([visitor, player, admin, member].filter((somebody) => may(somebody, permission))).toEqual([member]);
});

test.each(staff)("staff may %s", (permission) => {
  expect([visitor, player, member, admin].filter((somebody) => may(somebody, permission))).toEqual([admin]);
});

test("players can change their name once, and as often as they want with Akatsuki+", () => {
  expect(mayRename({ ...player, has_free_username_change: true })).toBe(true);
  expect(mayRename({ ...player, has_free_username_change: false })).toBe(false);
  expect(mayRename({ ...member, has_free_username_change: false })).toBe(true);
});
