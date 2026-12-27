import { FirstSteps } from "./FirstSteps";
import { SecondAccountFound } from "./SecondAccountFound";

interface WelcomeProps {
  username: string;
  /** False if the game found out that the person had an account already. */
  allowed: boolean;
}

export const Welcome = ({ username, allowed }: WelcomeProps) =>
  allowed ? <FirstSteps username={username} /> : <SecondAccountFound />;
