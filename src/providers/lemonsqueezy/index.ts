import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyLemonSqueezySignature } from "./verify.js";
import type { LemonSqueezyEventMap } from "./types.js";

export type { LemonSqueezyEventMap } from "./types.js";

/**
 * LemonSqueezy webhook provider.
 *
 * LemonSqueezy uses HMAC-SHA256 with a hex-encoded signature in the
 * `x-signature` header. The raw request body is signed directly.
 *
 * The event type is delivered in the `x-event-name` header and also in the
 * `meta.event_name` field of the payload.
 */
export const lemonsqueezy: WebhookProvider<LemonSqueezyEventMap> = {
  name: "lemonsqueezy",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyLemonSqueezySignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<LemonSqueezyEventMap> {
    try {
      const body = JSON.parse(rawBody);

      // Event name comes from the header or the meta field
      const eventName =
        headers["x-event-name"] ??
        body.meta?.event_name;

      if (!eventName) {
        throw new WebhookParseError(
          "lemonsqueezy",
          "Missing event name in x-event-name header and payload meta",
        );
      }

      return {
        type: eventName,
        data: body.data ?? body,
        raw: body,
        id: body.meta?.webhook_id,
        timestamp: body.meta?.created_at
          ? new Date(body.meta.created_at)
          : undefined,
      };
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw new WebhookParseError("lemonsqueezy", "Invalid JSON payload");
      }
      throw err;
    }
  },
};
