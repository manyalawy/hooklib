import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyTwilioSignature } from "./verify.js";
import type { TwilioEventMap } from "./types.js";

export type { TwilioEventMap } from "./types.js";

/**
 * Twilio webhook provider.
 *
 * Twilio uses HMAC-SHA1 for request validation. The full validation scheme
 * requires the request URL and sorted POST parameters. This provider performs
 * basic header verification and parses the webhook payload.
 *
 * The event type is derived from the CallStatus or MessageStatus fields,
 * combined with whether it is a call or message event.
 */
export const twilio: WebhookProvider<TwilioEventMap> = {
  name: "twilio",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyTwilioSignature(secret, headers, rawBody);
  },

  parse(
    _headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<TwilioEventMap> {
    try {
      const body = JSON.parse(rawBody);

      // Determine event type from payload fields
      let eventType: string;
      if (body.CallSid || body.CallStatus) {
        const status = (body.CallStatus ?? "unknown").toLowerCase();
        eventType = `call.${status}`;
      } else if (body.MessageSid || body.MessageStatus) {
        const status = (body.MessageStatus ?? "received").toLowerCase();
        eventType = `message.${status}`;
      } else {
        eventType = "unknown";
      }

      return {
        type: eventType,
        data: body,
        raw: body,
        id: body.CallSid ?? body.MessageSid,
      };
    } catch {
      throw new WebhookParseError("twilio", "Invalid JSON payload");
    }
  },
};
