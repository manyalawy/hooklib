import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifySendGridSignature } from "./verify.js";
import type { SendGridEventMap } from "./types.js";

export type { SendGridEventMap } from "./types.js";

/**
 * SendGrid webhook provider.
 *
 * SendGrid's Event Webhook sends batches of events as a JSON array.
 * The signed event webhook uses ECDSA via the
 * `x-twilio-email-event-webhook-signature` and
 * `x-twilio-email-event-webhook-timestamp` headers.
 *
 * This provider parses the first event in the batch for the top-level
 * WebhookEvent, while the full array is available via `raw`.
 */
export const sendgrid: WebhookProvider<SendGridEventMap> = {
  name: "sendgrid",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifySendGridSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<SendGridEventMap> {
    try {
      const body = JSON.parse(rawBody);

      // SendGrid sends an array of event objects
      const events: unknown[] = Array.isArray(body) ? body : [body];
      const firstEvent =
        (events[0] as Record<string, unknown>) ?? {};

      const eventType: string =
        (firstEvent.event as string) ?? "unknown";

      const timestamp =
        headers["x-twilio-email-event-webhook-timestamp"];

      return {
        type: eventType,
        data: firstEvent,
        raw: body,
        id: firstEvent.sg_event_id as string | undefined,
        timestamp: timestamp
          ? new Date(parseInt(timestamp, 10) * 1000)
          : firstEvent.timestamp
            ? new Date((firstEvent.timestamp as number) * 1000)
            : undefined,
      };
    } catch {
      throw new WebhookParseError(
        "sendgrid",
        "Invalid JSON payload",
      );
    }
  },
};
