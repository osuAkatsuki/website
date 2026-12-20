import { useHydrated } from "@tanstack/react-router";
import { type CSSProperties, type SubmitEvent, useId, useRef, useState } from "react";
import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { mostMonths, premiumPeriod, premiumPrice } from "#/domain/premium";
import { paypalUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { useFindPlayerId } from "#/queries/players";
import { usePremium } from "#/queries/premium";
import "./Purchase.css";

interface PurchaseProps {
  buyer: { id: number; username: string };
}

/** Asks for how long somebody wants Akatsuki+, and who gets it. They pay at PayPal. */
export const Purchase = ({ buyer }: PurchaseProps) => {
  const [months, setMonths] = useState(1);
  const values = { months, amount: premiumPrice(months) };
  return (
    <>
      <MonthsSlider months={months} onChange={setMonths} />
      <br />
      <output className="centered" style={{ display: "block" }}>
        {months === 1 ? (
          <RichText
            text="The cost of <b>{{ months }}</b> month of Akatsuki<sup>+</sup> is <b>${{ amount }} USD</b>"
            values={values}
          />
        ) : (
          <RichText
            text="The cost of <b>{{ months }}</b> months of Akatsuki<sup>+</sup> is <b>${{ amount }} USD</b>"
            values={values}
          />
        )}
      </output>
      <div className="ui internally celled two column center aligned stackable grid">
        <div className="column">
          <PayPalForm buyer={buyer} months={months} />
          <p style={{ marginTop: 40 }}>
            <RichText text="(If the cost of Akatsuki<sup>+</sup> is outside of your price range, please feel free to apply for a personalized quote at our email <code>support@akatsuki.gg</code>)" />
          </p>
        </div>
      </div>
    </>
  );
};

interface MonthsSliderProps {
  months: number;
  onChange: (months: number) => void;
}

const MonthsSlider = ({ months, onChange }: MonthsSliderProps) => {
  const { t } = useI18n();
  const id = useId();
  const chosen = { "--chosen": (months - 1) / (mostMonths - 1) } as CSSProperties;
  return (
    <>
      <p className="centered" style={{ marginBottom: 0 }}>
        <RichText text="<b>The cost of Akatsuki<sup>+</sup> is a fixed USD $5 / month.</b>" />
        <br />
        <br />
        <label htmlFor={id}>{t("Select your desired number of months using the slider below.")}</label>
      </p>
      <br />
      <input
        type="range"
        id={id}
        className="months-slider"
        style={chosen}
        min={1}
        max={mostMonths}
        value={months}
        onChange={(event) => {
          onChange(event.target.valueAsNumber);
        }}
      />
    </>
  );
};

/** PayPal hands these fields on to payments-service, so neither their names nor their values can change. */
const PayPalForm = ({ buyer, months }: PurchaseProps & { months: number }) => {
  const { paypal_email: payee } = usePremium();
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const findPlayerId = useFindPlayerId();
  const [name, setName] = useState(buyer.username);
  const recipient = useRef<HTMLInputElement>(null);
  const canFindPlayer = useHydrated();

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
      <div className="ui fluid labeled action input">
        <div className="ui label">{t("User:")}</div>
        <input
          aria-label={t("User:")}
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
        <ActionButton type="submit" className="ui blue button" busy={findPlayerId.isPending}>
          <span className="ui small header">
            <i className="fa-brands fa-paypal" /> {t("PayPal")}
          </span>
        </ActionButton>
      </div>
      <input type="hidden" name="business" value={payee} />
      <input type="hidden" name="cmd" value="_xclick" />
      <input type="hidden" name="lc" value="GB" />
      <input type="hidden" name="no_note" value="0" />
      <input type="hidden" name="currency_code" value="USD" />
    </form>
  );
};
