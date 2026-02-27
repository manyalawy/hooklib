import { secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a GitLab webhook using the x-gitlab-token header.
 *
 * GitLab uses a simple token-based verification: the configured secret
 * token is sent verbatim in the `x-gitlab-token` header. We compare
 * using a timing-safe comparison to prevent timing attacks.
 */
export function verifyGitLabSignature(
  secret: string,
  headers: Record<string, string>,
  _rawBody: string,
): void {
  const token = headers["x-gitlab-token"];
  if (!token) {
    throw new WebhookVerificationError(
      "gitlab",
      "Missing x-gitlab-token header",
      "MISSING_HEADER",
    );
  }

  const expectedBuf = Buffer.from(secret, "utf8");
  const receivedBuf = Buffer.from(token, "utf8");

  if (!secureCompare(expectedBuf, receivedBuf)) {
    throw new WebhookVerificationError(
      "gitlab",
      "Token mismatch",
      "TOKEN_MISMATCH",
    );
  }
}
