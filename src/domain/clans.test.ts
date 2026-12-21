import { expect, test } from "vitest";
import { joinPolicies, membershipAction } from "./clans";

const clan = { id: 7, owner: 1000, status: joinPolicies.open };
const without = { id: 1001, clan_id: 0 };

test("visitors have to log in before they can join", () => {
  expect(membershipAction(clan, null)).toBe("logIn");
});

test("visitors aren't asked to log in for a clan that nobody can join", () => {
  expect(membershipAction({ ...clan, status: joinPolicies.closed }, null)).toBe("nothingClosed");
});

test.each([
  ["open", "join"],
  ["inviteOnly", "joinWithInvite"],
  ["closed", "nothingClosed"],
] as const)("a clan that is %s lets players %s", (policy, expected) => {
  expect(membershipAction({ ...clan, status: joinPolicies[policy] }, without)).toBe(expected);
});

test("members can leave, whoever may join", () => {
  const member = { id: 1001, clan_id: 7 };
  expect(membershipAction(clan, member)).toBe("leave");
  expect(membershipAction({ ...clan, status: joinPolicies.closed }, member)).toBe("leave");
});

test("owners can't leave without disbanding the clan", () => {
  expect(membershipAction(clan, { id: 1000, clan_id: 7 })).toBe("disband");
});

test("nobody can be in two clans", () => {
  expect(membershipAction(clan, { id: 1001, clan_id: 8 })).toBe("nothingInAnotherClan");
});
