import type { Profile } from "#/api/profile";
import { TimeAgo } from "#/components/TimeAgo";
import { type AccountState, accountStateOf, may } from "#/domain/privileges";
import { RichText } from "#/i18n/I18n";
import { useSession } from "#/queries/session";

/** Says if a player is silenced and, to staff, if they are banned or the like. */
export const AccountNotices = ({ profile }: { profile: Profile }) => {
  const viewer = useSession();
  const silenceEnd = new Date(profile.silence_info.end);
  return (
    <>
      {silenceEnd > new Date() && (
        <div className="ui error centered message">
          <RichText
            text="User is <b>silenced</b> for {{ reason }}, expires {{ time }}."
            values={{ reason: profile.silence_info.reason, time: <TimeAgo date={silenceEnd} /> }}
          />
        </div>
      )}
      {may(viewer, "seeAccountStates") && <StateNotice state={accountStateOf(profile.privileges)} />}
    </>
  );
};

const stateTexts = {
  pending: <RichText text="User is <b>pending verification</b>." />,
  banned: <RichText text="User is <b>banned</b>." />,
  restricted: <RichText text="User is <b>restricted</b>." />,
  locked: <RichText text="User is <b>locked</b>." />,
};

const StateNotice = ({ state }: { state: AccountState }) =>
  state !== "normal" && (
    <div className={`ui ${state === "pending" ? "warning" : "error"} centered message`}>
      {stateTexts[state]}
    </div>
  );
