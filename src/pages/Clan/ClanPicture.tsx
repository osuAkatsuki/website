import { type ReactNode, useState } from "react";

interface ClanPictureProps {
  /** On any website, as clans choose it. It can be empty. */
  address: string;
  className: string;
  /** What's there if the clan has no such picture, or it can't be loaded */
  instead?: ReactNode;
}

/** A picture that a clan chose. Many of them are on websites that are gone. */
export const ClanPicture = ({ address, className, instead = null }: ClanPictureProps) => {
  const [failed, setFailed] = useState("");
  const fail = () => {
    setFailed(address);
  };
  if (!address || failed === address) return instead;
  return (
    <img
      src={address}
      alt=""
      className={className}
      // The browser may have failed to load it before React was there to hear about it.
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) fail();
      }}
      onError={fail}
    />
  );
};
