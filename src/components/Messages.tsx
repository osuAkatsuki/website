import { useRouter } from "@tanstack/react-router";
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useState } from "react";
import { Refusal } from "#/domain/refusal";
import { useI18n } from "#/i18n/I18n";
import "./Messages.css";

type MessageType = "success" | "info" | "warning" | "error";

interface Message {
  id: number;
  type: MessageType;
  content: ReactNode;
}

interface MessagesContextValue {
  message: Message | undefined;
  /**
   * Shows a message at the top of the page, instead of the one before. It's there until somebody closes it or goes
   * to another page.
   */
  show: (type: MessageType, content: ReactNode) => void;
  /** Like `show`, but on another page: `showAfter(navigate({ to: "/" }), "success", …)`. */
  showAfter: (navigation: Promise<void>, type: MessageType, content: ReactNode) => void;
  close: () => void;
}

const MessagesContext = createContext<MessagesContextValue | undefined>(undefined);

export const MessagesProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const [message, setMessage] = useState<Message>();
  const show = useCallback((type: MessageType, content: ReactNode) => {
    setMessage((before) => ({ id: (before?.id ?? 0) + 1, type, content }));
    window.scrollTo({ top: 0 });
  }, []);
  const showAfter = useCallback(
    (navigation: Promise<void>, ...message: Parameters<typeof show>) => {
      void navigation.then(() => {
        show(...message);
      });
    },
    [show],
  );
  const close = useCallback(() => {
    setMessage(undefined);
  }, []);
  useEffect(
    () =>
      router.subscribe("onBeforeLoad", ({ pathChanged }) => {
        if (pathChanged) close();
      }),
    [router, close],
  );
  const value = useMemo(() => ({ message, show, showAfter, close }), [message, show, showAfter, close]);
  return <MessagesContext value={value}>{children}</MessagesContext>;
};

export const useMessages = () => {
  const value = use(MessagesContext);
  if (!value) throw new Error("This has to be inside of a MessagesProvider.");
  return value;
};

/** A text for each reason. Without reasons there are no texts either, so that nobody forgets to name the reasons. */
type Explanations<Reason extends string> = [Reason] extends [never]
  ? Readonly<Record<string, never>>
  : Readonly<Record<Reason, ReactNode>>;

/**
 * Returns what `onError` should call if a change failed. If the API can refuse it, all reasons need a text, as in
 * `useFailureMessage<LogInRefusal>({ … })`. Everything else is unexpected.
 */
export const useFailureMessage = <Reason extends string = never>(
  explanations: Explanations<NoInfer<Reason>>,
) => {
  const { t } = useI18n();
  const { show } = useMessages();
  return (error: Error) => {
    const explanation =
      error instanceof Refusal ? (explanations as Record<string, ReactNode>)[error.reason] : undefined;
    const unexpected = t(
      "An error occurred while contacting the Akatsuki API. Please report this to an Akatsuki developer.",
    );
    show("error", explanation ?? unexpected);
  };
};

/** A coloured bar with a text. It can only be closed if `onClose` is set. */
export const MessageBar = ({
  type,
  children,
  onClose,
}: {
  type: MessageType;
  children: ReactNode;
  onClose?: () => void;
}) => {
  const { t } = useI18n();
  return (
    <div className={`message-bar ${type}`}>
      {onClose && (
        <button type="button" className="plain message-close" aria-label={t("Close")} onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>
      )}
      {children}
    </div>
  );
};

/** The message that `useMessages().show` was called with. A new one is another element, so it's read out again. */
export const ShownMessage = () => {
  const { message, close } = useMessages();
  if (!message) return null;
  return (
    <MessageBar key={message.id} type={message.type} onClose={close}>
      {message.content}
    </MessageBar>
  );
};
