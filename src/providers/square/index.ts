import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifySquareSignature } from "./verify.js";
import type { SquareEventMap } from "./types.js";

export type { SquareEventMap } from "./types.js";

/**
 * Square webhook provider.
 *
 * Square uses HMAC-SHA256 with a base64-encoded signature in the
 * `x-square-hmacsha256-signature` header.
 *
 * **Note:** Square's full verification scheme signs `notificationUrl + body`.
 * Since this library does not have access to the request URL, only the raw body
 * is used for signature computation. See the verify module for details.
 */
export const square: WebhookProvider<SquareEventMap> = {
  name: "square",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifySquareSignature(secret, headers, rawBody);
  },

  parse(
    _headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<SquareEventMap> {
    try {
      const body = JSON.parse(rawBody);

      return {
        type: body.type,
        data: body.data?.object ?? body.data ?? body,
        raw: body,
        id: body.event_id,
        timestamp: body.created_at
          ? new Date(body.created_at)
          : undefined,
      };
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw new WebhookParseError("square", "Invalid JSON payload");
      }
      throw err;
    }
  },
};
