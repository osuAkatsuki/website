import { useEffect, useRef, useState } from "react";
import { captchaScriptUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { MessageBar } from "./Messages";
import "./CaptchaField.css";

/** The name of the form field that has the answer. */
export const captchaAnswer = "g-recaptcha-response";

interface CaptchaFieldProps {
  /** Empty if there are no captchas, as in development. */
  siteKey: string;
  /** Asks again when it changes, because each answer only works once. */
  attempt: number;
}

/** Asks if somebody is human. */
export const CaptchaField = ({ siteKey, attempt }: CaptchaFieldProps) =>
  siteKey ? (
    <div className="field">
      <Captcha key={attempt} siteKey={siteKey} />
    </div>
  ) : null;

const Captcha = ({ siteKey }: { siteKey: string }) => {
  const { t } = useI18n();
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let left = false;
    const render = async () => {
      const recaptcha = await loadRecaptcha();
      // It can't be drawn twice into the same element.
      if (left || !container.current) return;
      const element = document.createElement("div");
      container.current.replaceChildren(element);
      recaptcha.render(element, { sitekey: siteKey, theme: "dark" });
    };
    render().catch(() => {
      setFailed(true);
    });
    return () => {
      left = true;
    };
  }, [siteKey]);

  return (
    <div role="alert">
      {failed ? (
        <MessageBar type="error">
          {t(
            "The captcha couldn't be loaded. Please check if something blocks google.com, such as an extension, and reload the page.",
          )}
        </MessageBar>
      ) : (
        <div ref={container} className="g-recaptcha" />
      )}
    </div>
  );
};

interface Recaptcha {
  ready: (callback: () => void) => void;
  render: (element: HTMLElement, options: { sitekey: string; theme: "dark" }) => number;
}

let loading: Promise<Recaptcha> | undefined;

/** Google's script is only loaded on pages that have a captcha. */
const loadRecaptcha = (): Promise<Recaptcha> =>
  (loading ??= new Promise((resolve, reject) => {
    const fail = () => {
      loading = undefined;
      reject(new Error("The captcha couldn't be loaded."));
    };
    const element = document.createElement("script");
    element.src = captchaScriptUrl;
    element.onload = () => {
      // Some extensions answer with an empty script.
      const { grecaptcha } = window as { grecaptcha?: Recaptcha };
      if (!grecaptcha) {
        fail();
        return;
      }
      grecaptcha.ready(() => {
        resolve(grecaptcha);
      });
    };
    element.onerror = fail;
    document.head.append(element);
  }));
