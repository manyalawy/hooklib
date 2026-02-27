import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifySvixSignature } from "./verify.js";
import type { SvixEventMap } from "./types.js";

export type { SvixEventMap } from "./types.js";
export { verifySvixSignature, decodeSvixSecret } from "./verify.js";

/**
 * Generic Svix webhook provider.
 *
 * Svix uses HMAC-SHA256 with base64-encoded signatures.
 * Works for any service that uses Svix for webhook delivery (Clerk, Resend, etc.).
 */
export const svix: WebhookProvider<SvixEventMap> = {
  name: "svix",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifySvixSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<SvixEventMap> {
    try {
      const body = JSON.parse(rawBody);
      const eventType = body.type ?? headers["svix-event-type"] ?? "unknown";

      return {
        type: eventType,
        data: body.data ?? body,
        raw: body,
        id: headers["svix-id"],
        timestamp: headers["svix-timestamp"]
          ? new Date(parseInt(headers["svix-timestamp"], 10) * 1000)
          : undefined,
      };
    } catch {
      throw new WebhookParseError("svix", "Invalid JSON payload");
    }
  },
};
