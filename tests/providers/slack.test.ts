import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { slack } from "../../src/providers/slack/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_slack_signing_secret";

function generateSlackSignature(
  secret: string,
  timestamp: number,
  body: string,
): string {
  const signedPayload = `v0:${timestamp}:${body}`;
  const sig = createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");
  return `v0=${sig}`;
}

describe("slack provider", () => {
  it("has correct name", () => {
    expect(slack.name).toBe("slack");
  });

  describe("verify", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("succeeds with valid signature", () => {
      const now = Math.floor(Date.now() / 1000);
      vi.setSystemTime(now * 1000);
      const body = '{"type":"event_callback","event":{"type":"message"}}';
      const sig = generateSlackSignature(SECRET, now, body);

      expect(() =>
        slack.verify(
          SECRET,
          {
            "x-slack-signature": sig,
            "x-slack-request-timestamp": String(now),
          },
          body,
        ),
      ).not.toThrow();
    });

    it("throws on missing x-slack-signature header", () => {
      expect(() =>
        slack.verify(
          SECRET,
          { "x-slack-request-timestamp": "1234567890" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on missing x-slack-request-timestamp header", () => {
      expect(() =>
        slack.verify(
          SECRET,
          { "x-slack-signature": "v0=abc" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on signature mismatch", () => {
      const now = Math.floor(Date.now() / 1000);
      vi.setSystemTime(now * 1000);
      const sig = `v0=${"a".repeat(64)}`;

      expect(() =>
        slack.verify(
          SECRET,
          {
            "x-slack-signature": sig,
            "x-slack-request-timestamp": String(now),
          },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on expired timestamp", () => {
      const expired = Math.floor(Date.now() / 1000) - 600;
      vi.setSystemTime(Date.now());
      const body = "test";
      const sig = generateSlackSignature(SECRET, expired, body);

      expect(() =>
        slack.verify(
          SECRET,
          {
            "x-slack-signature": sig,
            "x-slack-request-timestamp": String(expired),
          },
          body,
        ),
      ).toThrow(/Timestamp outside tolerance/);
    });
  });

  describe("parse", () => {
    it("parses a valid Slack event callback", () => {
      const payload = JSON.stringify({
        type: "event_callback",
        event_id: "Ev12345",
        event_time: 1706140800,
        event: {
          type: "message",
          text: "Hello",
          channel: "C12345",
        },
      });

      const event = slack.parse({}, payload);
      expect(event.type).toBe("message");
      expect(event.data).toEqual(
        expect.objectContaining({ type: "message", text: "Hello" }),
      );
      expect(event.id).toBe("Ev12345");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("falls back to body.type when event.type is absent", () => {
      const payload = JSON.stringify({
        type: "url_verification",
        challenge: "abc123",
      });

      const event = slack.parse({}, payload);
      expect(event.type).toBe("url_verification");
    });

    it("throws on invalid JSON", () => {
      expect(() => slack.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
