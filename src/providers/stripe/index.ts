import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyStripeSignature, parseStripeSignature } from "./verify.js";
import type { StripeEventMap } from "./types.js";

export type { StripeEventMap } from "./types.js";

/**
 * Stripe webhook provider.
 *
 * Stripe uses HMAC-SHA256 with a timestamp-prefixed payload.
 * The signature header format is: `t=<timestamp>,v1=<signature>`
 */
export const stripe: WebhookProvider<StripeEventMap> = {
  name: "stripe",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyStripeSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<StripeEventMap> {
    try {
      const body = JSON.parse(rawBody);
      const sigHeader = headers["stripe-signature"];
      const { timestamp } = sigHeader
        ? parseStripeSignature(sigHeader)
        : { timestamp: 0 };

      return {
        type: body.type,
        data: body.data?.object ?? body.data,
        raw: body,
        id: body.id,
        timestamp: timestamp ? new Date(timestamp * 1000) : undefined,
      };
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw new WebhookParseError("stripe", "Invalid JSON payload");
      }
      throw err;
    }
  },
};
