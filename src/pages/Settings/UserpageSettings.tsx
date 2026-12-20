import { useEffect, useState } from "react";
import { Bbcode } from "#/components/Bbcode";
import { Form } from "#/components/Form";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { SettingsLayout } from "#/components/SettingsLayout";
import { SubmitButton } from "#/components/SubmitButton";
import { bbcodeHelpUrl } from "#/domain/urls";
import { isTooLongForUserpage } from "#/domain/userpages";
import { useI18n } from "#/i18n/I18n";
import { useSaveUserpage, useUserpagePreview } from "#/queries/personalisation";
import { useUserpage } from "#/queries/profile";
import { usePlayer } from "#/queries/session";
import "./UserpageSettings.css";

/** In milliseconds. The preview waits until nothing was typed for this long. */
const typingPause = 800;

export const UserpageSettings = () => {
  const { t } = useI18n();
  const player = usePlayer();
  return (
    <SettingsLayout title={t("Userpage")} player={player}>
      <div className="ui segment">
        {player.may_have_userpage ? (
          <UserpageForm playerId={player.id} />
        ) : (
          t("Your userpage privileges have been revoked by an Administrator.")
        )}
      </div>
    </SettingsLayout>
  );
};

const UserpageForm = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const userpage = useUserpage(playerId);
  const save = useSaveUserpage();
  const [text, setText] = useState(userpage.text);
  const tooLong = isTooLongForUserpage(text);
  const tooLongMessage = t("Userpage content is too long, maximum is 65535 characters");

  return (
    <Form
      fields={[]}
      busy={save.isPending}
      onSubmit={() => {
        if (tooLong) {
          show("error", tooLongMessage);
          return;
        }
        save.mutate(text, {
          onSuccess: () => {
            show("success", t("Your userpage has been saved."));
          },
          onError: showFailure,
        });
      }}
    >
      <textarea
        className="monospace"
        aria-label={t("Userpage")}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
      />
      <p>
        <a href={bbcodeHelpUrl} target="_blank" rel="noreferrer">
          {t("BBCode syntax reference")}
        </a>
      </p>
      <div className="ui divider" />
      {tooLong ? (
        <div className="ui segment" id="userpage-content">
          {tooLongMessage}
        </div>
      ) : (
        <Preview text={text} saved={userpage} />
      )}
      <div className="ui divider" />
      <SubmitButton>{t("Save")}</SubmitButton>
    </Form>
  );
};

interface PreviewProps {
  text: string;
  saved: { text: string; html: string };
}

const Preview = ({ text, saved }: PreviewProps) => {
  const settledText = useSettled(text);
  const isSaved = settledText === saved.text;
  const { data: html, isFetching } = useUserpagePreview(isSaved ? undefined : settledText);
  return (
    <div className={`ui segment${isFetching ? " loading" : ""}`} id="userpage-content">
      <Bbcode html={isSaved ? saved.html : (html ?? saved.html)} />
    </div>
  );
};

/** Returns a text once it hasn't changed for a moment. */
const useSettled = (text: string) => {
  const [settled, setSettled] = useState(text);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSettled(text);
    }, typingPause);
    return () => {
      clearTimeout(timer);
    };
  }, [text]);
  return settled;
};
