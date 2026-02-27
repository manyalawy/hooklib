import { describe, it, expect } from "vitest";
import { createWebhookHandler, normalizeHeaders } from "../../src/core/verify.js";
import { WebhookVerificationError } from "../../src/core/errors.js";
import type { WebhookProvider, WebhookEvent } from "../../src/core/types.js";

describe("normalizeHeaders", () => {
  it("lowercases all header keys", () => {
    const result = normalizeHeaders({
      "Content-Type": "application/json",
      "X-Custom-Header": "value",
    });
    expect(result["content-type"]).toBe("application/json");
    expect(result["x-custom-header"]).toBe("value");
  });

  it("handles already-lowercase headers", () => {
    const result = normalizeHeaders({ "content-type": "text/plain" });
    expect(result["content-type"]).toBe("text/plain");
  });
});

describe("createWebhookHandler", () => {
  const mockProvider: WebhookProvider<{ test: { id: string } }> = {
    name: "test-provider",
    verify(secret, headers, rawBody) {
      if (headers["x-sig"] !== "valid") {
        throw new WebhookVerificationError("test-provider", "Bad sig");
      }
    },
    parse(_headers, rawBody): WebhookEvent<{ test: { id: string } }> {
      const body = JSON.parse(rawBody);
      return {
        type: "test",
        data: body,
        raw: body,
      };
    },
  };

  it("verifies and parses a valid webhook", () => {
    const handler = createWebhookHandler(mockProvider, { secret: "s" });
    const event = handler.verifyAndParse(
      { "X-Sig": "valid" },
      '{"id":"123"}',
    );
    expect(event.type).toBe("test");
    expect(event.data).toEqual({ id: "123" });
  });

  it("throws on invalid signature", () => {
    const handler = createWebhookHandler(mockProvider, { secret: "s" });
    expect(() =>
      handler.verifyAndParse({ "X-Sig": "invalid" }, '{"id":"123"}'),
    ).toThrow(WebhookVerificationError);
  });

  it("normalizes headers before passing to provider", () => {
    const handler = createWebhookHandler(mockProvider, { secret: "s" });
    // "X-Sig" gets normalized to "x-sig"
    const event = handler.verifyAndParse(
      { "X-Sig": "valid" },
      '{"id":"123"}',
    );
    expect(event.type).toBe("test");
  });

  it("exposes the provider on the handler", () => {
    const handler = createWebhookHandler(mockProvider, { secret: "s" });
    expect(handler.provider.name).toBe("test-provider");
  });
});
