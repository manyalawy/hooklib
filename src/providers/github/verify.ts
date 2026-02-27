import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a GitHub webhook signature using x-hub-signature-256 header.
 *
 * GitHub signs the raw body with HMAC-SHA256 using the webhook secret.
 * The header value is prefixed with "sha256=".
 */
export function verifyGitHubSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  const signature = headers["x-hub-signature-256"];
  if (!signature) {
    throw new WebhookVerificationError(
      "github",
      "Missing x-hub-signature-256 header",
      "MISSING_HEADER",
    );
  }

  if (!signature.startsWith("sha256=")) {
    throw new WebhookVerificationError(
      "github",
      "Invalid signature format: expected sha256= prefix",
      "INVALID_HEADER",
    );
  }

  const expectedSig = computeHmac("sha256", secret, rawBody);
  const receivedSig = Buffer.from(signature.slice(7), "hex");

  if (!secureCompare(expectedSig, receivedSig)) {
    throw new WebhookVerificationError(
      "github",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }
}
