import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { resend } from "../../src/providers/resend/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

// Resend uses Svix under the hood: secret is base64-encoded with optional whsec_ prefix
const RAW_SECRET = Buffer.from("test_resend_svix_secret_key");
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

describe("resend provider", () => {
  it("has correct name", () => {
    expect(resend.name).toBe("resend");
  });

  describe("verify", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("succeeds with valid Svix signature", () => {
      const now = Math.floor(Date.now() / 1000);
      vi.setSystemTime(now * 1000);
      const body = '{"type":"email.sent","data":{}}';
      const msgId = "msg_resend_001";
      const timestamp = String(now);
      const sig = generateSvixSignature(RAW_SECRET, msgId, timestamp, body);

      expect(() =>
        resend.verify(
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

    it("throws on missing svix headers", () => {
      expect(() => resend.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on signature mismatch", () => {
      const now = Math.floor(Date.now() / 1000);
      vi.setSystemTime(now * 1000);

      expect(() =>
        resend.verify(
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
        resend.verify(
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
    it("parses a valid Resend event", () => {
      const payload = JSON.stringify({
        type: "email.sent",
        data: {
          email_id: "em_001",
          to: ["user@example.com"],
          subject: "Hello",
        },
      });

      const event = resend.parse(
        { "svix-id": "msg_resend_001", "svix-timestamp": "1706140800" },
        payload,
      );
      expect(event.type).toBe("email.sent");
      expect(event.data).toEqual(
        expect.objectContaining({ email_id: "em_001" }),
      );
      expect(event.id).toBe("msg_resend_001");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("throws on invalid JSON", () => {
      expect(() => resend.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
