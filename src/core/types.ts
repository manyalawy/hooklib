/**
 * Represents a parsed webhook event with typed payloads.
 */
export interface WebhookEvent<
  TEventMap extends Record<string, unknown> = Record<string, unknown>,
> {
  /** The event type identifier (e.g., "checkout.session.completed") */
  type: keyof TEventMap & string;
  /** The typed event payload */
  data: TEventMap[keyof TEventMap];
  /** The raw, unparsed event object */
  raw: unknown;
  /** Timestamp of when the event was created, if provided by the provider */
  timestamp?: Date;
  /** Unique event ID, if provided by the provider */
  id?: string;
}

/**
 * Interface that every webhook provider must implement.
 *
 * @typeParam TEventMap - A map of event type strings to their payload types
 */
export interface WebhookProvider<
  TEventMap extends Record<string, unknown> = Record<string, unknown>,
> {
  /** Human-readable provider name (e.g., "stripe", "github") */
  readonly name: string;

  /**
   * Verify the webhook signature. Throws WebhookVerificationError on failure.
   *
   * @param secret - The webhook signing secret
   * @param headers - The request headers (lowercase keys)
   * @param rawBody - The raw request body as a string
   */
  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void;

  /**
   * Parse the webhook payload into a typed event.
   *
   * @param headers - The request headers (lowercase keys)
   * @param rawBody - The raw request body as a string
   * @returns The parsed webhook event
   */
  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<TEventMap>;
}

/**
 * Options for creating a webhook handler.
 */
export interface WebhookHandlerOptions {
  /** The webhook signing secret */
  secret: string;
}

/**
 * A configured webhook handler that can verify and parse incoming webhooks.
 */
export interface WebhookHandler<
  TEventMap extends Record<string, unknown> = Record<string, unknown>,
> {
  /** The underlying provider */
  readonly provider: WebhookProvider<TEventMap>;

  /**
   * Verify and parse an incoming webhook request.
   *
   * @param headers - The request headers (lowercase keys)
   * @param rawBody - The raw request body as a string
   * @returns The verified and parsed webhook event
   */
  verifyAndParse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<TEventMap>;
}
