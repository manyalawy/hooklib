import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import {
  verifyPaddleSignature,
  parsePaddleSignature,
} from "./verify.js";
import type { PaddleEventMap } from "./types.js";

export type { PaddleEventMap } from "./types.js";

/**
 * Paddle Billing (v2) webhook provider.
 *
 * Paddle uses HMAC-SHA256 with a timestamp-prefixed payload. The signature header
 * `paddle-signature` has the format `ts=<timestamp>;h1=<hash>`.
 */
export const paddle: WebhookProvider<PaddleEventMap> = {
  name: "paddle",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyPaddleSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<PaddleEventMap> {
    try {
      const body = JSON.parse(rawBody);

      const sigHeader = headers["paddle-signature"];
      const { timestamp } = sigHeader
        ? parsePaddleSignature(sigHeader)
        : { timestamp: "" };

      return {
        type: body.event_type,
        data: body.data ?? body,
        raw: body,
        id: body.event_id ?? body.notification_id,
        timestamp: body.occurred_at
          ? new Date(body.occurred_at)
          : timestamp
            ? new Date(parseInt(timestamp, 10) * 1000)
            : undefined,
      };
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw new WebhookParseError("paddle", "Invalid JSON payload");
      }
      throw err;
    }
  },
};
