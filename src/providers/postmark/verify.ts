import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a Postmark webhook request.
 *
 * Postmark webhooks do not use signature verification by default.
 * This implementation performs a basic check that the request appears
 * to originate from Postmark by validating the content type and
 * that the body is non-empty.
 *
 * For additional security, configure IP allowlisting or use Postmark's
 * basic auth feature for webhook URLs.
 *
 * @param _secret - Unused (Postmark does not sign webhooks by default)
 * @param headers - Request headers (lowercase keys)
 * @param rawBody - Raw request body string
 */
export function verifyPostmarkSignature(
  _secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  if (!rawBody || rawBody.trim().length === 0) {
    throw new WebhookVerificationError(
      "postmark",
      "Empty request body",
      "INVALID_PAYLOAD",
    );
  }

  const contentType = headers["content-type"];
  if (contentType && !contentType.includes("application/json")) {
    throw new WebhookVerificationError(
      "postmark",
      "Expected application/json content type",
      "INVALID_HEADER",
    );
  }
}
