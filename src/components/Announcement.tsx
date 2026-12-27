import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { useState } from "react";
import { fingerprintOf } from "#/domain/fingerprint";
import { MessageBar } from "./Messages";
import { TrustedHtml } from "./TrustedHtml";

interface AnnouncementProps {
  /** Where it is. Each place remembers its own announcement. */
  place: "everywhere" | "homepage";
  /** What staff wrote. */
  html: string;
}

/** Something that staff want players to know. Whoever closes it doesn't see it again until staff write something else. */
export const Announcement = ({ place, html }: AnnouncementProps) => {
  const cookie = `closed_announcement_${place}`;
  const [closed, setClosed] = useState(() => readCookie(cookie));
  const fingerprint = fingerprintOf(html);
  if (closed === fingerprint) return null;
  const close = () => {
    document.cookie = `${cookie}=${fingerprint};path=/;max-age=31536000;samesite=lax`;
    setClosed(fingerprint);
  };
  return (
    <MessageBar type="info" onClose={close}>
      <TrustedHtml html={html} />
    </MessageBar>
  );
};

/** It's a cookie, so that the server leaves out what was closed, and nothing moves when the page is there. */
const readCookie = createIsomorphicFn()
  .server((name: string) => getCookie(name))
  .client((name: string) =>
    document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(`${name}=`))
      ?.slice(name.length + 1),
  );
