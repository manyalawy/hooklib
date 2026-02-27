import type {
  WebhookEvent,
  WebhookHandler,
  WebhookHandlerOptions,
  WebhookProvider,
} from "./types.js";

/**
 * Create a configured webhook handler for a given provider.
 *
 * @example
 * ```ts
 * import { createWebhookHandler } from "hookkit";
 * import { stripe } from "hookkit/providers/stripe";
 *
 * const handler = createWebhookHandler(stripe, {
 *   secret: process.env.STRIPE_WEBHOOK_SECRET!,
 * });
 *
 * const event = handler.verifyAndParse(headers, rawBody);
 * ```
 */
export function createWebhookHandler<
  TEventMap extends Record<string, unknown>,
>(
  provider: WebhookProvider<TEventMap>,
  options: WebhookHandlerOptions,
): WebhookHandler<TEventMap> {
  return {
    provider,
    verifyAndParse(
      headers: Record<string, string>,
      rawBody: string,
    ): WebhookEvent<TEventMap> {
      const normalized = normalizeHeaders(headers);
      provider.verify(options.secret, normalized, rawBody);
      return provider.parse(normalized, rawBody);
    },
  };
}

/**
 * Normalize header keys to lowercase for consistent lookup.
 */
export function normalizeHeaders(
  headers: Record<string, string>,
): Record<string, string> {
  const normalized: Record<string, string> = {};
  for (const key of Object.keys(headers)) {
    normalized[key.toLowerCase()] = headers[key];
  }
  return normalized;
}
