import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyPayPalWebhook } from "./verify.js";
import type { PayPalEventMap } from "./types.js";

export type { PayPalEventMap } from "./types.js";

/**
 * PayPal webhook provider.
 *
 * **Important:** PayPal webhooks are verified via PayPal's API using certificate-based
 * signature verification. Since this library is zero-dependency and cannot make HTTP
 * calls, the `verify()` method only validates that required transmission headers are
 * present and that the webhook ID matches the expected value (passed as `secret`).
 *
 * For full verification in production, call PayPal's
 * `POST /v1/notifications/verify-webhook-signature` endpoint after receiving the webhook.
 */
export const paypal: WebhookProvider<PayPalEventMap> = {
  name: "paypal",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyPayPalWebhook(secret, headers, rawBody);
  },

  parse(
    _headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<PayPalEventMap> {
    try {
      const body = JSON.parse(rawBody);

      return {
        type: body.event_type,
        data: body.resource ?? body,
        raw: body,
        id: body.id,
        timestamp: body.create_time
          ? new Date(body.create_time)
          : undefined,
      };
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw new WebhookParseError("paypal", "Invalid JSON payload");
      }
      throw err;
    }
  },
};
