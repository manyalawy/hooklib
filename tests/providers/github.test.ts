import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { github } from "../../src/providers/github/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_github_secret";

function sign(secret: string, body: string): string {
  const sig = createHmac("sha256", secret).update(body, "utf8").digest("hex");
  return `sha256=${sig}`;
}

describe("github provider", () => {
  it("has correct name", () => {
    expect(github.name).toBe("github");
  });

  describe("verify", () => {
    it("succeeds with valid signature", () => {
      const body = '{"action":"opened"}';
      const sig = sign(SECRET, body);

      expect(() =>
        github.verify(SECRET, { "x-hub-signature-256": sig }, body),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => github.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on invalid prefix", () => {
      expect(() =>
        github.verify(SECRET, { "x-hub-signature-256": "md5=abc" }, "body"),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on signature mismatch", () => {
      const badSig = "sha256=" + "a".repeat(64);
      expect(() =>
        github.verify(SECRET, { "x-hub-signature-256": badSig }, "body"),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses push event", () => {
      const body = JSON.stringify({
        ref: "refs/heads/main",
        commits: [{ id: "abc123", message: "test" }],
      });
      const event = github.parse(
        {
          "x-github-event": "push",
          "x-github-delivery": "delivery-123",
        },
        body,
      );

      expect(event.type).toBe("push");
      expect(event.data).toEqual(
        expect.objectContaining({ ref: "refs/heads/main" }),
      );
      expect(event.id).toBe("delivery-123");
    });

    it("throws on missing event type header", () => {
      expect(() => github.parse({}, '{"a":"b"}')).toThrow(WebhookParseError);
    });

    it("throws on invalid JSON", () => {
      expect(() =>
        github.parse({ "x-github-event": "push" }, "not-json"),
      ).toThrow(WebhookParseError);
    });
  });
});
