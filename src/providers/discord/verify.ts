import { verify } from "node:crypto";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a Discord webhook signature using Ed25519.
 *
 * Discord signs webhooks with Ed25519. The headers are:
 *   x-signature-ed25519: <hex-encoded signature>
 *   x-signature-timestamp: <timestamp>
 *
 * The signed content is: `${timestamp}${rawBody}`
 * The "secret" is the application's public key (hex-encoded).
 *
 * @param publicKey - The Discord application public key (hex string)
 * @param headers - Request headers (lowercase keys)
 * @param rawBody - Raw request body string
 */
export function verifyDiscordSignature(
  publicKey: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  const signature = headers["x-signature-ed25519"];
  if (!signature) {
    throw new WebhookVerificationError(
      "discord",
      "Missing x-signature-ed25519 header",
      "MISSING_HEADER",
    );
  }

  const timestamp = headers["x-signature-timestamp"];
  if (!timestamp) {
    throw new WebhookVerificationError(
      "discord",
      "Missing x-signature-timestamp header",
      "MISSING_HEADER",
    );
  }

  const signedContent = timestamp + rawBody;

  try {
    const isValid = verify(
      null, // Ed25519 does not need an algorithm parameter
      Buffer.from(signedContent),
      {
        key: Buffer.from(publicKey, "hex"),
        format: "der",
        type: "spki",
      },
      Buffer.from(signature, "hex"),
    );

    if (!isValid) {
      throw new WebhookVerificationError(
        "discord",
        "Signature mismatch",
        "SIGNATURE_MISMATCH",
      );
    }
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      throw err;
    }
    throw new WebhookVerificationError(
      "discord",
      "Signature verification failed",
      "SIGNATURE_MISMATCH",
    );
  }
}
