import { useHydrated } from "@tanstack/react-router";
import { type CSSProperties, type SubmitEvent, useId, useRef, useState } from "react";
import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { mostMonths, premiumPeriod, premiumPrice } from "#/domain/premium";
import { paypalUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { useFindPlayerId } from "#/queries/players";
import { usePremium } from "#/queries/premium";
import "#/styles/buttons.css";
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
      <output className="premium-cost">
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
      <PayPalForm buyer={buyer} months={months} />
      <p className="premium-quote">
        <RichText text="(If the cost of Akatsuki<sup>+</sup> is outside of your price range, please feel free to apply for a personalized quote at our email <code>support@akatsuki.gg</code>)" />
      </p>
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
      <p className="premium-price">
        <RichText text="<b>The cost of Akatsuki<sup>+</sup> is a fixed USD $5 / month.</b>" />
      </p>
      <label className="premium-slider-label" htmlFor={id}>
        {t("Select your desired number of months using the slider below.")}
      </label>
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
      <div className="paypal-field">
        <label className="paypal-label" htmlFor={nameId}>
          {t("User:")}
        </label>
        <input
          id={nameId}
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
        <ActionButton
          type="submit"
          className="btn-primary btn-small paypal-button"
          busy={findPlayerId.isPending}
        >
          <i className="fa-brands fa-paypal" aria-hidden="true" /> {t("PayPal")}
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
