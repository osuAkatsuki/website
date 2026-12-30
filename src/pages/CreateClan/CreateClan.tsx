import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import type { CreateClanRefusal } from "#/api/clans";
import { Field } from "#/components/Field";
import { FormCard } from "#/components/FormCard";
import { MessageBar, useFailureMessage, useMessages } from "#/components/Messages";
import { useClanImageRefusals } from "#/components/useClanImageRefusals";
import { useClanRefusals } from "#/components/useClanRefusals";
import { canUpload, imageTypes } from "#/domain/images";
import { Refusal } from "#/domain/refusal";
import { RichText, useI18n } from "#/i18n/I18n";
import { useCreateClan, useSaveClanIcon } from "#/queries/clans";
import { usePlayer } from "#/queries/session";
import { useWebsite } from "#/queries/website";
import "#/styles/hero.css";
import "#/styles/cards.css";

export const CreateClan = () => {
  const { t } = useI18n();
  return (
    <>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Create Clan")}</h1>
        </div>
      </div>
      <div className="homepage-main narrow-main">
        <NewClan />
      </div>
    </>
  );
};

const NewClan = () => {
  const { t } = useI18n();
  const player = usePlayer();
  const { clan_creation_open: open } = useWebsite();
  const navigate = useNavigate();
  const { show, showAfter } = useMessages();
  const create = useCreateClan();
  const saveIcon = useSaveClanIcon();
  const iconRefusals = useClanImageRefusals();
  const [icon, setIcon] = useState<File>();
  const closed = t("Sorry, it's not possible to create a clan at the moment. Please try again later.");
  const inAClan = t("You're already in a Clan.");
  const showFailure = useFailureMessage<CreateClanRefusal>({
    ...useClanRefusals(),
    closed,
    already_in_a_clan: inAClan,
  });

  if (!open) return <MessageBar type="error">{closed}</MessageBar>;
  // Whoever has just created one is on the way to it.
  if (player.clan_id !== 0 && create.isIdle) return <p className="info-card">{inAClan}</p>;

  return (
    <FormCard
      fields={["name", "tag", "description"]}
      busy={create.isPending || create.isSuccess}
      onSubmit={(clan) => {
        create.mutate(clan, {
          onSuccess: (id) => {
            const toClan = () => navigate({ to: "/c/$clan", params: { clan: String(id) } });
            if (!icon) {
              showAfter(toClan(), "success", t("Clan created."));
              return;
            }
            saveIcon.mutate(icon, {
              onSuccess: () => {
                showAfter(toClan(), "success", t("Clan created."));
              },
              // The clan is there without an icon, and its owner can upload one in the clan's settings.
              onError: (error) => {
                const reasons: Readonly<Record<string, string | undefined>> = iconRefusals;
                const reason = error instanceof Refusal ? reasons[error.reason] : undefined;
                showAfter(
                  toClan(),
                  "warning",
                  <>
                    {t("Your clan was created, but its icon couldn't be saved.")} {reason}
                  </>,
                );
              },
            });
          },
          onError: showFailure,
        });
      }}
    >
      <Field
        label={<RichText text="Name (2 to 15 characters, alphanumeric, spaces, <code>_[]-</code>)" />}
        name="name"
        type="text"
        autoComplete="off"
        placeholder={t("Name")}
        required
      />
      <Field
        label={t("Clan Tag (1 to 8 characters)")}
        name="tag"
        type="text"
        autoComplete="off"
        placeholder={t("Clan Tag")}
        required
      />
      <Field
        label={t("Description (optional)")}
        name="description"
        type="text"
        autoComplete="off"
        placeholder={t("Description")}
        maxLength={256}
      />
      <Field
        label={t("Icon (optional)")}
        name="icon"
        type="file"
        accept={imageTypes.join(",")}
        onChange={({ target }) => {
          const chosen = target.files?.[0];
          const usable = chosen && canUpload(chosen) ? chosen : undefined;
          if (chosen && !usable) {
            target.value = "";
            show("error", iconRefusals.not_an_image);
          }
          setIcon(usable);
        }}
      />
    </FormCard>
  );
};
