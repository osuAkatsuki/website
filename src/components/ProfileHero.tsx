import type { ReactNode } from "react";
import { customProperty } from "./customProperty";
import "./ProfileHero.css";

interface ProfileHeroProps {
  avatarUrl: string;
  /** What's behind the player: a picture, with the class `profile-hero-picture`, or a colour such as "#ff66aa" */
  picture: ReactNode;
  colour: string | undefined;
  children: ReactNode;
}

/** The top of a profile. Without a background, there's the player's blurred avatar. */
export const ProfileHero = ({ avatarUrl, picture, colour, children }: ProfileHeroProps) => (
  <section className="profile-hero" style={colour ? customProperty("--user-bg", colour) : undefined}>
    {picture}
    {!picture && !colour && (
      <img src={avatarUrl} alt="" className="profile-hero-backdrop" aria-hidden="true" />
    )}
    <div className="profile-hero-content">
      <img src={avatarUrl} alt="" className="profile-avatar" width="138" height="138" />
      {children}
    </div>
  </section>
);
