import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyPostmarkSignature } from "./verify.js";
import type { PostmarkEventMap } from "./types.js";

export type { PostmarkEventMap } from "./types.js";

/**
 * Postmark webhook provider.
 *
 * Postmark webhooks do not use signature verification by default.
 * The event type is determined by the `RecordType` field in the payload.
 */
export const postmark: WebhookProvider<PostmarkEventMap> = {
  name: "postmark",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyPostmarkSignature(secret, headers, rawBody);
  },

  parse(
    _headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<PostmarkEventMap> {
    try {
      const body = JSON.parse(rawBody);

      const eventType: string = body.RecordType ?? "unknown";

      return {
        type: eventType,
        data: body,
        raw: body,
        id: body.MessageID,
      };
    } catch {
      throw new WebhookParseError(
        "postmark",
        "Invalid JSON payload",
      );
    }
  },
};
