import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { svix } from "../../src/providers/svix/index.js";
import { WebhookVerificationError } from "../../src/core/errors.js";

// Svix secrets are base64-encoded, optionally with whsec_ prefix
const RAW_SECRET = Buffer.from("test_svix_secret_key_1234");
const SECRET = "whsec_" + RAW_SECRET.toString("base64");

function generateSvixSignature(
  secret: Buffer,
  msgId: string,
  timestamp: string,
  body: string,
): string {
  const signedContent = `${msgId}.${timestamp}.${body}`;
  const sig = createHmac("sha256", secret)
    .update(signedContent, "utf8")
    .digest("base64");
  return `v1,${sig}`;
}

describe("svix provider", () => {
  it("has correct name", () => {
    expect(svix.name).toBe("svix");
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
      const body = '{"type":"test.event","data":{}}';
      const msgId = "msg_123";
      const timestamp = String(now);
      const sig = generateSvixSignature(RAW_SECRET, msgId, timestamp, body);

      expect(() =>
        svix.verify(
          SECRET,
          {
            "svix-id": msgId,
            "svix-timestamp": timestamp,
            "svix-signature": sig,
          },
          body,
        ),
      ).not.toThrow();
    });

    it("throws on missing headers", () => {
      expect(() => svix.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on signature mismatch", () => {
      const now = Math.floor(Date.now() / 1000);
      vi.setSystemTime(now * 1000);

      expect(() =>
        svix.verify(
          SECRET,
          {
            "svix-id": "msg_1",
            "svix-timestamp": String(now),
            "svix-signature": "v1,badsignature==",
          },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on expired timestamp", () => {
      const expired = Math.floor(Date.now() / 1000) - 600;
      vi.setSystemTime(Date.now());
      const body = "test";
      const msgId = "msg_1";
      const timestamp = String(expired);
      const sig = generateSvixSignature(RAW_SECRET, msgId, timestamp, body);

      expect(() =>
        svix.verify(
          SECRET,
          {
            "svix-id": msgId,
            "svix-timestamp": timestamp,
            "svix-signature": sig,
          },
          body,
        ),
      ).toThrow(/Timestamp outside tolerance/);
    });
  });

  describe("parse", () => {
    it("parses event with type and data fields", () => {
      const body = JSON.stringify({
        type: "user.created",
        data: { id: "usr_1", email: "a@b.com" },
      });
      const event = svix.parse(
        { "svix-id": "msg_1", "svix-timestamp": "1700000000" },
        body,
      );

      expect(event.type).toBe("user.created");
      expect(event.data).toEqual({ id: "usr_1", email: "a@b.com" });
      expect(event.id).toBe("msg_1");
      expect(event.timestamp).toBeInstanceOf(Date);
    });
  });
});
