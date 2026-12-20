import { Heading, type HeadingProps } from "./Heading";
import { MessageBar } from "./Messages";

interface MessagePageProps {
  title: string;
  /** The picture behind the title. Without one, the title is only for screen readers. */
  picture?: HeadingProps["picture"];
  children: string;
}

/** A page that only says something, such as why there's nothing at its address. */
export const MessagePage = ({ title, picture, children }: MessagePageProps) => (
  <>
    {!picture && <h1 className="sr-only">{title}</h1>}
    <MessageBar type="warning">{children}</MessageBar>
    {picture && <Heading title={title} picture={picture} />}
  </>
);
