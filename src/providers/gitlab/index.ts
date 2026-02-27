import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyGitLabSignature } from "./verify.js";
import type { GitLabEventMap } from "./types.js";

export type { GitLabEventMap } from "./types.js";

/**
 * Map GitLab event header values to normalized event type keys.
 *
 * GitLab sends event types like "Push Hook", "Merge Request Hook", etc.
 * We normalize these to simpler keys matching the event map.
 */
const EVENT_TYPE_MAP: Record<string, string> = {
  "Push Hook": "push",
  "Merge Request Hook": "merge_request",
  "Issue Hook": "issue",
  "Pipeline Hook": "pipeline",
  "Tag Push Hook": "tag_push",
  "Note Hook": "note",
  "Build Hook": "build",
  "Wiki Page Hook": "wiki_page",
};

/**
 * GitLab webhook provider.
 *
 * GitLab uses a simple secret token sent in the `x-gitlab-token` header.
 * The event type is delivered in the `x-gitlab-event` header.
 */
export const gitlab: WebhookProvider<GitLabEventMap> = {
  name: "gitlab",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyGitLabSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<GitLabEventMap> {
    const eventHeader = headers["x-gitlab-event"];
    if (!eventHeader) {
      throw new WebhookParseError(
        "gitlab",
        "Missing x-gitlab-event header",
      );
    }

    const eventType = EVENT_TYPE_MAP[eventHeader] ?? eventHeader;

    try {
      const body = JSON.parse(rawBody);
      return {
        type: eventType,
        data: body,
        raw: body,
      };
    } catch {
      throw new WebhookParseError("gitlab", "Invalid JSON payload");
    }
  },
};
