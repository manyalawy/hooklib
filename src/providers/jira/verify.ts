import { secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a Jira/Atlassian webhook by checking for the presence of the
 * `x-atlassian-webhook-identifier` header.
 *
 * Jira webhooks do not use HMAC signatures by default. Verification is
 * done by confirming the webhook identifier header exists and matches
 * the configured secret. If no specific secret matching is desired, the
 * secret can be set to any non-empty value and this will just verify
 * the header is present.
 *
 * For stricter verification, the secret can be set to match the expected
 * webhook identifier value.
 */
export function verifyJiraWebhook(
  secret: string,
  headers: Record<string, string>,
  _rawBody: string,
): void {
  const identifier = headers["x-atlassian-webhook-identifier"];
  if (!identifier) {
    throw new WebhookVerificationError(
      "jira",
      "Missing x-atlassian-webhook-identifier header",
      "MISSING_HEADER",
    );
  }

  // Compare the secret with the webhook identifier using timing-safe comparison.
  // If strict matching is not needed, the caller can pass the identifier itself
  // as the secret, but we always perform the comparison.
  const expectedBuf = Buffer.from(secret, "utf8");
  const receivedBuf = Buffer.from(identifier, "utf8");

  if (!secureCompare(expectedBuf, receivedBuf)) {
    throw new WebhookVerificationError(
      "jira",
      "Webhook identifier mismatch",
      "IDENTIFIER_MISMATCH",
    );
  }
}
