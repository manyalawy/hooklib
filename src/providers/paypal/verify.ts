import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a PayPal webhook by checking that required transmission headers are present.
 *
 * **Important limitation:** PayPal webhook verification requires calling PayPal's
 * `/v1/notifications/verify-webhook-signature` API endpoint with the transmission ID,
 * timestamp, webhook ID, and the certificate URL. Since this library is zero-dependency
 * and does not make HTTP requests, full cryptographic verification is not performed here.
 *
 * The `secret` parameter is treated as the expected webhook ID configured in the PayPal
 * developer dashboard. This function validates that all required transmission headers
 * are present and that the `paypal-webhook-id` header matches the expected webhook ID.
 *
 * For production use, you should additionally verify the webhook by calling PayPal's
 * verification API endpoint.
 *
 * @param secret - The expected PayPal webhook ID
 * @param headers - Request headers (lowercase keys)
 * @param _rawBody - Raw request body string (unused, included for interface conformance)
 */
export function verifyPayPalWebhook(
  secret: string,
  headers: Record<string, string>,
  _rawBody: string,
): void {
  const webhookId = headers["paypal-webhook-id"];
  if (!webhookId) {
    throw new WebhookVerificationError(
      "paypal",
      "Missing paypal-webhook-id header",
      "MISSING_HEADER",
    );
  }

  const transmissionId = headers["paypal-transmission-id"];
  if (!transmissionId) {
    throw new WebhookVerificationError(
      "paypal",
      "Missing paypal-transmission-id header",
      "MISSING_HEADER",
    );
  }

  const transmissionTime = headers["paypal-transmission-time"];
  if (!transmissionTime) {
    throw new WebhookVerificationError(
      "paypal",
      "Missing paypal-transmission-time header",
      "MISSING_HEADER",
    );
  }

  const transmissionSig = headers["paypal-transmission-sig"];
  if (!transmissionSig) {
    throw new WebhookVerificationError(
      "paypal",
      "Missing paypal-transmission-sig header",
      "MISSING_HEADER",
    );
  }

  // Validate that the webhook ID matches the expected value
  if (webhookId !== secret) {
    throw new WebhookVerificationError(
      "paypal",
      "Webhook ID mismatch",
      "WEBHOOK_ID_MISMATCH",
    );
  }
}
