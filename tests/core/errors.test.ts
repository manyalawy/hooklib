import { describe, it, expect } from "vitest";
import {
  WebhookVerificationError,
  WebhookParseError,
} from "../../src/core/errors.js";

describe("WebhookVerificationError", () => {
  it("includes provider name in message", () => {
    const err = new WebhookVerificationError("stripe", "Bad signature");
    expect(err.message).toBe(
      "[stripe] Webhook verification failed: Bad signature",
    );
    expect(err.provider).toBe("stripe");
    expect(err.name).toBe("WebhookVerificationError");
  });

  it("defaults code to VERIFICATION_FAILED", () => {
    const err = new WebhookVerificationError("github", "fail");
    expect(err.code).toBe("VERIFICATION_FAILED");
  });

  it("uses provided error code", () => {
    const err = new WebhookVerificationError(
      "stripe",
      "Missing header",
      "MISSING_HEADER",
    );
    expect(err.code).toBe("MISSING_HEADER");
  });

  it("is an instance of Error", () => {
    const err = new WebhookVerificationError("test", "msg");
    expect(err).toBeInstanceOf(Error);
  });
});

describe("WebhookParseError", () => {
  it("includes provider name in message", () => {
    const err = new WebhookParseError("shopify", "Invalid JSON");
    expect(err.message).toBe("[shopify] Webhook parse error: Invalid JSON");
    expect(err.provider).toBe("shopify");
    expect(err.name).toBe("WebhookParseError");
  });

  it("defaults code to PARSE_FAILED", () => {
    const err = new WebhookParseError("test", "fail");
    expect(err.code).toBe("PARSE_FAILED");
  });
});
