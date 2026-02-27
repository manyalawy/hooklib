import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyLinearSignature } from "./verify.js";
import type { LinearEventMap } from "./types.js";

export type { LinearEventMap } from "./types.js";

/**
 * Linear webhook provider.
 *
 * Linear uses HMAC-SHA256 via the `linear-signature` header (hex-encoded).
 * The event type is contained in the `type` field of the JSON payload
 * (e.g., "Issue", "Comment", "Project", "Cycle").
 */
export const linear: WebhookProvider<LinearEventMap> = {
  name: "linear",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyLinearSignature(secret, headers, rawBody);
  },

  parse(
    _headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<LinearEventMap> {
    let body: Record<string, unknown>;

    try {
      body = JSON.parse(rawBody);
    } catch {
      throw new WebhookParseError("linear", "Invalid JSON payload");
    }

    const eventType = body.type;
    if (typeof eventType !== "string") {
      throw new WebhookParseError(
        "linear",
        "Missing or invalid type field in payload",
      );
    }

    return {
      type: eventType,
      data: body,
      raw: body,
      id: typeof body.webhookId === "string" ? body.webhookId : undefined,
      timestamp: typeof body.createdAt === "string"
        ? new Date(body.createdAt)
        : undefined,
    };
  },
};
