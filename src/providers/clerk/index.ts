import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifySvixSignature } from "../svix/verify.js";
import type { ClerkEventMap } from "./types.js";

export type { ClerkEventMap } from "./types.js";

/**
 * Clerk webhook provider.
 *
 * Clerk uses Svix for webhook delivery, so signature verification
 * follows the Svix protocol (svix-id, svix-timestamp, svix-signature headers).
 */
export const clerk: WebhookProvider<ClerkEventMap> = {
  name: "clerk",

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
  ): WebhookEvent<ClerkEventMap> {
    try {
      const body = JSON.parse(rawBody);
      return {
        type: body.type,
        data: body.data,
        raw: body,
        id: headers["svix-id"],
        timestamp: headers["svix-timestamp"]
          ? new Date(parseInt(headers["svix-timestamp"], 10) * 1000)
          : undefined,
      };
    } catch {
      throw new WebhookParseError("clerk", "Invalid JSON payload");
    }
  },
};
