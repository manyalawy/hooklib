import { describe, it, expect, vi } from "vitest";
import { nextjsAdapter } from "../../src/adapters/nextjs.js";
import { WebhookVerificationError } from "../../src/core/errors.js";
import type { WebhookProvider } from "../../src/core/types.js";

const mockProvider: WebhookProvider = {
  name: "test",
  verify(secret, headers, _rawBody) {
    if (headers["x-sig"] !== "valid") {
      throw new WebhookVerificationError("test", "Bad signature");
    }
  },
  parse(_headers, rawBody) {
    const body = JSON.parse(rawBody);
    return { type: "test.event", data: body, raw: body };
  },
};

describe("nextjsAdapter", () => {
  it("returns 200 and calls onEvent on success", async () => {
    const onEvent = vi.fn();
    const handler = nextjsAdapter(mockProvider, {
      secret: "s",
      onEvent,
    });

    const headers = new Headers();
    headers.set("x-sig", "valid");

    const req = {
      headers,
      text: () => Promise.resolve('{"id":"1"}'),
    };

    const res = await handler(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body).toEqual({ received: true });
    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: "test.event" }),
    );
  });

  it("returns 400 on verification failure", async () => {
    const handler = nextjsAdapter(mockProvider, {
      secret: "s",
      onEvent: vi.fn(),
    });

    const headers = new Headers();
    headers.set("x-sig", "invalid");

    const req = {
      headers,
      text: () => Promise.resolve('{"id":"1"}'),
    };

    const res = await handler(req);
    expect(res.status).toBe(400);
  });

  it("works with plain object headers", async () => {
    const onEvent = vi.fn();
    const handler = nextjsAdapter(mockProvider, {
      secret: "s",
      onEvent,
    });

    const req = {
      headers: { "X-Sig": "valid" } as Record<string, string>,
      text: () => Promise.resolve('{"id":"2"}'),
    };

    const res = await handler(req);
    expect(res.status).toBe(200);
    expect(onEvent).toHaveBeenCalled();
  });
});
