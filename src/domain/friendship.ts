/** Friends can be added by one side alone. It's mutual if the other player did it too. */
export type Friendship = "none" | "friend" | "mutual";

export const friendshipOf = ({ friend, mutual }: { friend: boolean; mutual: boolean }): Friendship => {
  if (!friend) return "none";
  return mutual ? "mutual" : "friend";
};
