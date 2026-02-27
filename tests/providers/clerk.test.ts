import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { clerk } from "../../src/providers/clerk/index.js";
import { WebhookVerificationError } from "../../src/core/errors.js";

const RAW_SECRET = Buffer.from("clerk_test_secret_key");
const SECRET = "whsec_" + RAW_SECRET.toString("base64");

function generateSignature(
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

describe("clerk provider", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("has correct name", () => {
    expect(clerk.name).toBe("clerk");
  });

  it("verifies valid Svix-based signature", () => {
    const now = Math.floor(Date.now() / 1000);
    vi.setSystemTime(now * 1000);
    const body = JSON.stringify({
      type: "user.created",
      data: { id: "user_1", first_name: "Test" },
    });
    const msgId = "msg_clerk_1";
    const ts = String(now);
    const sig = generateSignature(RAW_SECRET, msgId, ts, body);

    expect(() =>
      clerk.verify(
        SECRET,
        {
          "svix-id": msgId,
          "svix-timestamp": ts,
          "svix-signature": sig,
        },
        body,
      ),
    ).not.toThrow();
  });

  it("throws on invalid signature", () => {
    const now = Math.floor(Date.now() / 1000);
    vi.setSystemTime(now * 1000);

    expect(() =>
      clerk.verify(
        SECRET,
        {
          "svix-id": "msg_1",
          "svix-timestamp": String(now),
          "svix-signature": "v1,invalid==",
        },
        "{}",
      ),
    ).toThrow(WebhookVerificationError);
  });

  it("parses Clerk user event", () => {
    const body = JSON.stringify({
      type: "user.created",
      data: {
        id: "user_abc",
        first_name: "Jane",
        last_name: "Doe",
        email_addresses: [
          { id: "ea_1", email_address: "jane@example.com" },
        ],
      },
    });

    const event = clerk.parse(
      { "svix-id": "msg_1", "svix-timestamp": "1700000000" },
      body,
    );

    expect(event.type).toBe("user.created");
    expect(event.data).toEqual(
      expect.objectContaining({ id: "user_abc", first_name: "Jane" }),
    );
  });
});
