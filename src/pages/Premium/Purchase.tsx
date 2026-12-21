import { useHydrated } from "@tanstack/react-router";
import { type SubmitEvent, useId, useRef, useState } from "react";
import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { premiumPeriod, premiumPrice } from "#/domain/premium";
import { paypalUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { useFindPlayerId } from "#/queries/players";
import { usePremium } from "#/queries/premium";
import { MonthsChoice } from "./MonthsChoice";
import "#/styles/buttons.css";
import "#/styles/cards.css";
import "#/styles/fields.css";
import "./Purchase.css";

interface PurchaseProps {
  buyer: { id: number; username: string };
}

/** Asks for how long somebody wants Akatsuki+, and who gets it. They pay at PayPal. */
export const Purchase = ({ buyer }: PurchaseProps) => (
  <section id="purchase" className="info-card premium-purchase">
    <h2>
      <RichText text="Get Akatsuki<sup>+</sup>" />
    </h2>
    <PayPalForm buyer={buyer} />
    <p className="premium-quote">
      <RichText text="(If the cost of Akatsuki<sup>+</sup> is outside of your price range, please feel free to apply for a personalized quote at our email <code>support@akatsuki.gg</code>)" />
    </p>
  </section>
);

/** PayPal hands these fields on to payments-service, so neither their names nor their values can change. */
const PayPalForm = ({ buyer }: PurchaseProps) => {
  const { paypal_email: payee } = usePremium();
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const findPlayerId = useFindPlayerId();
  const [months, setMonths] = useState(1);
  const [name, setName] = useState(buyer.username);
  const recipient = useRef<HTMLInputElement>(null);
  const canFindPlayer = useHydrated();
  const nameId = useId();

  /** The account is given by its ID, which belongs to the name that was entered. */
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    findPlayerId.mutate(name, {
      onSuccess: (id) => {
        if (id === null || !recipient.current) {
          show(
            "error",
            t(
              "The username you input does not seem to exist in our systems. Please check their username and ensure that it is correct.",
            ),
          );
          return;
        }
        recipient.current.value = `userid=${id}`;
        form.submit();
      },
      onError: showFailure,
    });
  };

  return (
    // Somebody else would get Akatsuki+ if the ID didn't belong to the name. So nothing can be sent before our scripts
    // can look it up, and the name can't be changed while they do.
    <form className="paypal-form" action={paypalUrl} method="post" inert={!canFindPlayer} onSubmit={submit}>
      <input type="hidden" name="on0" value="Period" />
      <input type="hidden" name="os0" value={premiumPeriod(months)} />
      <input ref={recipient} type="hidden" name="custom" defaultValue={`userid=${buyer.id}`} />
      <input type="hidden" name="on1" value="Akatsuki user to give premium:" />
      <input type="hidden" name="amount" value={premiumPrice(months)} />
      <div className="premium-choices">
        <MonthsChoice months={months} onChange={setMonths} />
        <div>
          <label className="premium-question" htmlFor={nameId}>
            {t("Who gets it?")}
          </label>
          <input
            id={nameId}
            className="home-input premium-recipient"
            name="os1"
            type="text"
            placeholder={t("Example Username")}
            value={name}
            readOnly={findPlayerId.isPending}
            required
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
          <p className="premium-hint">
            {t("It's a great gift, too: enter a friend's name instead of yours.")}
          </p>
        </div>
      </div>
      <div className="premium-total">
        <Total months={months} />
        <ActionButton type="submit" className="btn-primary" busy={findPlayerId.isPending}>
          <i className="fa-brands fa-paypal" aria-hidden="true" /> {t("Pay with PayPal")}
        </ActionButton>
        <p className="premium-hint">
          {t("Payments are processed automatically and generally apply within 5 minutes of purchase.")}
        </p>
      </div>
      <input type="hidden" name="business" value={payee} />
      <input type="hidden" name="cmd" value="_xclick" />
      <input type="hidden" name="lc" value="GB" />
      <input type="hidden" name="no_note" value="0" />
      <input type="hidden" name="currency_code" value="USD" />
    </form>
  );
};

const Total = ({ months }: { months: number }) => (
  <output className="premium-cost">
    <span className="premium-amount">${premiumPrice(months)}</span>
    <span>
      {months === 1 ? (
        <RichText text="1 month of Akatsuki<sup>+</sup>, in US dollars" />
      ) : (
        <RichText text="{{ months }} months of Akatsuki<sup>+</sup>, in US dollars" values={{ months }} />
      )}
    </span>
  </output>
);
