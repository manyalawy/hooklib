import { describe, it, expect, vi } from "vitest";
import { expressAdapter } from "../../src/adapters/express.js";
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

function createMockRes() {
  const res: Record<string, unknown> = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  return res as unknown as { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn>; send: ReturnType<typeof vi.fn> };
}

describe("expressAdapter", () => {
  it("verifies, parses, and calls onEvent", async () => {
    const onEvent = vi.fn();
    const handler = expressAdapter(mockProvider, {
      secret: "s",
      onEvent,
    });

    const req = {
      headers: { "x-sig": "valid" },
      body: '{"id":"1"}',
    };
    const res = createMockRes();

    await handler(req as never, res as never);

    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: "test.event", data: { id: "1" } }),
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ received: true });
  });

  it("returns 400 on verification failure", async () => {
    const onEvent = vi.fn();
    const handler = expressAdapter(mockProvider, {
      secret: "s",
      onEvent,
    });

    const req = {
      headers: { "x-sig": "invalid" },
      body: '{"id":"1"}',
    };
    const res = createMockRes();

    await handler(req as never, res as never);

    expect(onEvent).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("calls custom error handler when provided", async () => {
    const onError = vi.fn();
    const handler = expressAdapter(mockProvider, {
      secret: "s",
      onEvent: vi.fn(),
      onError,
    });

    const req = {
      headers: { "x-sig": "invalid" },
      body: '{"id":"1"}',
    };
    const res = createMockRes();

    await handler(req as never, res as never);

    expect(onError).toHaveBeenCalled();
  });

  it("handles Buffer rawBody", async () => {
    const onEvent = vi.fn();
    const handler = expressAdapter(mockProvider, {
      secret: "s",
      onEvent,
    });

    const req = {
      headers: { "x-sig": "valid" },
      rawBody: Buffer.from('{"id":"buf"}'),
    };
    const res = createMockRes();

    await handler(req as never, res as never);

    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ data: { id: "buf" } }),
    );
  });
});
