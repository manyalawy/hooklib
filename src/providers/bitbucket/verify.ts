import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a Bitbucket webhook signature using the x-hub-signature header.
 *
 * Bitbucket Server supports HMAC-SHA256 signatures via the `x-hub-signature`
 * header, prefixed with "sha256=". This follows the same pattern as GitHub's
 * webhook signatures.
 */
export function verifyBitbucketSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  const signature = headers["x-hub-signature"];
  if (!signature) {
    throw new WebhookVerificationError(
      "bitbucket",
      "Missing x-hub-signature header",
      "MISSING_HEADER",
    );
  }

  if (!signature.startsWith("sha256=")) {
    throw new WebhookVerificationError(
      "bitbucket",
      "Invalid signature format: expected sha256= prefix",
      "INVALID_HEADER",
    );
  }

  const expectedSig = computeHmac("sha256", secret, rawBody);
  const receivedSig = Buffer.from(signature.slice(7), "hex");

  if (!secureCompare(expectedSig, receivedSig)) {
    throw new WebhookVerificationError(
      "bitbucket",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }
}
