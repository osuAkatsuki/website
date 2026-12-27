import { CopyButton } from "#/components/CopyButton";
import { RichText, useI18n } from "#/i18n/I18n";

const launchOption = "-devserver akatsuki.gg";

export const ConnectWithShortcut = () => {
  const { t } = useI18n();
  return (
    <section className="info-card verify-way">
      <h2>{t("With a shortcut")}</h2>
      <p>{t("Nothing to download. You make a second shortcut that opens osu! on Akatsuki.")}</p>
      <ol>
        <li>
          <RichText text="Right-click <code>osu!.exe</code> and choose <b>Create shortcut</b>." />
        </li>
        <li>
          <RichText text="Right-click the new shortcut and choose <b>Properties</b>." />
        </li>
        <li>
          <RichText text="At the end of <b>Target</b>, add a space and this:" />
          <div className="verify-option">
            <code>{launchOption}</code>
            <CopyButton text={launchOption} />
          </div>
        </li>
        <li>{t("Open the shortcut, and log in with your new account.")}</li>
      </ol>
    </section>
  );
};
