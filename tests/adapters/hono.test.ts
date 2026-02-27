import { describe, it, expect, vi } from "vitest";
import { honoAdapter } from "../../src/adapters/hono.js";
import { WebhookVerificationError } from "../../src/core/errors.js";
import type { WebhookProvider } from "../../src/core/types.js";

const mockProvider: WebhookProvider = {
  name: "test",
  verify(_secret, headers, _rawBody) {
    if (headers["x-sig"] !== "valid") {
      throw new WebhookVerificationError("test", "Bad signature");
    }
  },
  parse(_headers, rawBody) {
    const body = JSON.parse(rawBody);
    return { type: "test.event", data: body, raw: body };
  },
};

function createMockContext(headerMap: Record<string, string>, body: string) {
  const headers = new Headers(headerMap);
  return {
    req: {
      text: () => Promise.resolve(body),
      raw: { headers },
      header: (name: string) => headers.get(name) ?? undefined,
    },
    json: vi.fn((data: unknown, status?: number) => {
      return new Response(JSON.stringify(data), {
        status: status ?? 200,
        headers: { "Content-Type": "application/json" },
      });
    }),
  };
}

describe("honoAdapter", () => {
  it("returns 200 on success", async () => {
    const onEvent = vi.fn();
    const handler = honoAdapter(mockProvider, { secret: "s", onEvent });

    const c = createMockContext({ "x-sig": "valid" }, '{"id":"1"}');
    const res = await handler(c as never);

    expect(res.status).toBe(200);
    expect(onEvent).toHaveBeenCalled();
  });

  it("returns 400 on failure", async () => {
    const handler = honoAdapter(mockProvider, {
      secret: "s",
      onEvent: vi.fn(),
    });

    const c = createMockContext({ "x-sig": "bad" }, '{"id":"1"}');
    const res = await handler(c as never);

    expect(res.status).toBe(400);
  });
});
