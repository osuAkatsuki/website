import { patcherUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import "#/styles/buttons.css";

export const ConnectWithPatcher = () => {
  const { t } = useI18n();
  return (
    <section className="info-card verify-way">
      <h2>
        {t("With our patcher")} <span className="verify-easiest">{t("Easiest")}</span>
      </h2>
      <p>{t("It connects you, and shows your misses and live pp on Relax and Autopilot.")}</p>
      <ol>
        <li>{t("Download the patcher and open it. There's nothing to install.")}</li>
        <li>{t("Press Launch. It starts osu! and connects you to Akatsuki.")}</li>
        <li>{t("Log in with your new account.")}</li>
      </ol>
      <a href={patcherUrl} className="btn-primary">
        {t("Download for Windows")}
      </a>
      <p className="verify-privacy">
        <RichText text="The patcher sends us technical information, as described in our <a href='/doc/privacy'>privacy policy</a>." />
      </p>
    </section>
  );
};
