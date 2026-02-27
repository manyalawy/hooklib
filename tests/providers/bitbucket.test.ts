import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { bitbucket } from "../../src/providers/bitbucket/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_bitbucket_secret";

function sign(secret: string, body: string): string {
  const sig = createHmac("sha256", secret).update(body, "utf8").digest("hex");
  return `sha256=${sig}`;
}

describe("bitbucket provider", () => {
  it("has correct name", () => {
    expect(bitbucket.name).toBe("bitbucket");
  });

  describe("verify", () => {
    it("succeeds with valid signature", () => {
      const body = '{"push":{"changes":[]}}';
      const sig = sign(SECRET, body);

      expect(() =>
        bitbucket.verify(SECRET, { "x-hub-signature": sig }, body),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => bitbucket.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on invalid prefix", () => {
      expect(() =>
        bitbucket.verify(
          SECRET,
          { "x-hub-signature": "md5=abc" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on signature mismatch", () => {
      const badSig = "sha256=" + "a".repeat(64);

      expect(() =>
        bitbucket.verify(SECRET, { "x-hub-signature": badSig }, "body"),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a repo:push event", () => {
      const payload = JSON.stringify({
        push: { changes: [{ new: { name: "main" } }] },
      });

      const event = bitbucket.parse(
        {
          "x-event-key": "repo:push",
          "x-request-uuid": "req-uuid-123",
        },
        payload,
      );
      expect(event.type).toBe("repo:push");
      expect(event.data).toEqual(
        expect.objectContaining({ push: expect.any(Object) }),
      );
      expect(event.id).toBe("req-uuid-123");
    });

    it("throws on missing x-event-key header", () => {
      expect(() => bitbucket.parse({}, '{"a":"b"}')).toThrow(WebhookParseError);
    });

    it("throws on invalid JSON", () => {
      expect(() =>
        bitbucket.parse({ "x-event-key": "repo:push" }, "not-json"),
      ).toThrow(WebhookParseError);
    });
  });
});
