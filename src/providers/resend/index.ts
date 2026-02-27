import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyResendSignature } from "./verify.js";
import type { ResendEventMap } from "./types.js";

export type { ResendEventMap } from "./types.js";

/**
 * Resend webhook provider.
 *
 * Resend uses Svix for webhook delivery, so signature verification
 * follows the Svix protocol (svix-id, svix-timestamp, svix-signature headers).
 * The event type is in the `type` field of the payload.
 */
export const resend: WebhookProvider<ResendEventMap> = {
  name: "resend",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyResendSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<ResendEventMap> {
    try {
      const body = JSON.parse(rawBody);

      return {
        type: body.type,
        data: body.data ?? body,
        raw: body,
        id: headers["svix-id"],
        timestamp: headers["svix-timestamp"]
          ? new Date(parseInt(headers["svix-timestamp"], 10) * 1000)
          : undefined,
      };
    } catch {
      throw new WebhookParseError("resend", "Invalid JSON payload");
    }
  },
};
