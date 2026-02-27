import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyGitHubSignature } from "./verify.js";
import type { GitHubEventMap } from "./types.js";

export type { GitHubEventMap } from "./types.js";

/**
 * GitHub webhook provider.
 *
 * GitHub uses HMAC-SHA256 via the `x-hub-signature-256` header.
 * The event type is delivered in the `x-github-event` header.
 */
export const github: WebhookProvider<GitHubEventMap> = {
  name: "github",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyGitHubSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<GitHubEventMap> {
    const eventType = headers["x-github-event"];
    if (!eventType) {
      throw new WebhookParseError(
        "github",
        "Missing x-github-event header",
      );
    }

    try {
      const body = JSON.parse(rawBody);
      return {
        type: eventType,
        data: body,
        raw: body,
        id: headers["x-github-delivery"],
      };
    } catch {
      throw new WebhookParseError("github", "Invalid JSON payload");
    }
  },
};
