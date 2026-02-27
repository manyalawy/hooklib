import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { linear } from "../../src/providers/linear/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_linear_webhook_secret";

function sign(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body, "utf8").digest("hex");
}

describe("linear provider", () => {
  it("has correct name", () => {
    expect(linear.name).toBe("linear");
  });

  describe("verify", () => {
    it("succeeds with valid signature", () => {
      const body = '{"type":"Issue","action":"create"}';
      const sig = sign(SECRET, body);

      expect(() =>
        linear.verify(SECRET, { "linear-signature": sig }, body),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => linear.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on signature mismatch", () => {
      const badSig = "a".repeat(64);

      expect(() =>
        linear.verify(SECRET, { "linear-signature": badSig }, "body"),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a valid Linear event", () => {
      const payload = JSON.stringify({
        type: "Issue",
        action: "create",
        webhookId: "wh_lin_001",
        createdAt: "2024-05-20T09:00:00Z",
        data: { id: "issue_123", title: "Bug fix" },
      });

      const event = linear.parse({}, payload);
      expect(event.type).toBe("Issue");
      expect(event.data).toEqual(
        expect.objectContaining({ type: "Issue", action: "create" }),
      );
      expect(event.id).toBe("wh_lin_001");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("throws on missing type field", () => {
      const payload = JSON.stringify({ action: "create" });

      expect(() => linear.parse({}, payload)).toThrow(WebhookParseError);
    });

    it("throws on invalid JSON", () => {
      expect(() => linear.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
