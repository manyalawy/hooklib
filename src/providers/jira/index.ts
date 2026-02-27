import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyJiraWebhook } from "./verify.js";
import type { JiraEventMap } from "./types.js";

export type { JiraEventMap } from "./types.js";

/**
 * Jira webhook provider.
 *
 * Jira/Atlassian webhooks are verified by checking the
 * `x-atlassian-webhook-identifier` header. The event type is contained
 * in the `webhookEvent` field of the JSON payload (e.g.,
 * "jira:issue_created", "comment_created").
 */
export const jira: WebhookProvider<JiraEventMap> = {
  name: "jira",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyJiraWebhook(secret, headers, rawBody);
  },

  parse(
    _headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<JiraEventMap> {
    let body: Record<string, unknown>;

    try {
      body = JSON.parse(rawBody);
    } catch {
      throw new WebhookParseError("jira", "Invalid JSON payload");
    }

    const eventType = body.webhookEvent;
    if (typeof eventType !== "string") {
      throw new WebhookParseError(
        "jira",
        "Missing or invalid webhookEvent field in payload",
      );
    }

    return {
      type: eventType,
      data: body,
      raw: body,
      timestamp: typeof body.timestamp === "number"
        ? new Date(body.timestamp)
        : undefined,
    };
  },
};
