/**
 * The API didn't do something, and said why. What it can say is a type next to the function of each endpoint in
 * src/api, such as `LogInRefusal`.
 */
export class Refusal extends Error {
  override name = "Refusal";
  readonly status: number;
  readonly reason: string;
  /** Whose account it's about. The API only says it if somebody logs in before their account was verified. */
  readonly userId: number | undefined;

  constructor(
    message: string,
    { status, reason, userId }: { status: number; reason: string; userId?: number | undefined },
  ) {
    super(message);
    this.status = status;
    this.reason = reason;
    this.userId = userId;
  }
}
