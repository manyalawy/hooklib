import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyBitbucketSignature } from "./verify.js";
import type { BitbucketEventMap } from "./types.js";

export type { BitbucketEventMap } from "./types.js";

/**
 * Bitbucket webhook provider.
 *
 * Bitbucket Server uses HMAC-SHA256 via the `x-hub-signature` header
 * with a `sha256=` prefix. The event type is delivered in the
 * `x-event-key` header.
 */
export const bitbucket: WebhookProvider<BitbucketEventMap> = {
  name: "bitbucket",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyBitbucketSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<BitbucketEventMap> {
    const eventKey = headers["x-event-key"];
    if (!eventKey) {
      throw new WebhookParseError(
        "bitbucket",
        "Missing x-event-key header",
      );
    }

    try {
      const body = JSON.parse(rawBody);
      return {
        type: eventKey,
        data: body,
        raw: body,
        id: headers["x-request-uuid"],
      };
    } catch {
      throw new WebhookParseError("bitbucket", "Invalid JSON payload");
    }
  },
};
