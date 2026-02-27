import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifySlackSignature } from "./verify.js";
import type { SlackEventMap } from "./types.js";

export type { SlackEventMap } from "./types.js";

/**
 * Slack webhook provider.
 *
 * Slack uses HMAC-SHA256 with a versioned signing scheme.
 * The signature header format is: `v0=<hex>`
 * The signed payload is: `v0:${timestamp}:${rawBody}`
 * The event type is found in the `event.type` field of the body.
 */
export const slack: WebhookProvider<SlackEventMap> = {
  name: "slack",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifySlackSignature(secret, headers, rawBody);
  },

  parse(
    _headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<SlackEventMap> {
    try {
      const body = JSON.parse(rawBody);

      // Slack wraps events in an envelope with event.type
      const eventType: string =
        body.event?.type ?? body.type ?? "unknown";

      return {
        type: eventType,
        data: body.event ?? body,
        raw: body,
        id: body.event_id,
        timestamp: body.event_time
          ? new Date(body.event_time * 1000)
          : undefined,
      };
    } catch {
      throw new WebhookParseError("slack", "Invalid JSON payload");
    }
  },
};
