import { createWebhookHandler } from "../core/verify.js";
import type { WebhookEvent, WebhookProvider } from "../core/types.js";

export interface HonoAdapterOptions<
  TEventMap extends Record<string, unknown>,
> {
  secret: string;
  onEvent: (event: WebhookEvent<TEventMap>) => void | Promise<void>;
}

/**
 * Minimal Hono context interface.
 */
interface HonoContext {
  req: {
    text(): Promise<string>;
    raw: { headers: Headers };
    header(name: string): string | undefined;
  };
  json(data: unknown, status?: number): Response;
}

/**
 * Create a Hono route handler for webhook verification.
 *
 * @example
 * ```ts
 * import { Hono } from "hono";
 * import { honoAdapter } from "hookkit/adapters/hono";
 * import { stripe } from "hookkit/providers/stripe";
 *
 * const app = new Hono();
 * app.post("/webhooks/stripe",
 *   honoAdapter(stripe, {
 *     secret: process.env.STRIPE_WEBHOOK_SECRET!,
 *     onEvent: async (event) => {
 *       console.log(event.type, event.data);
 *     },
 *   })
 * );
 * ```
 */
export function honoAdapter<TEventMap extends Record<string, unknown>>(
  provider: WebhookProvider<TEventMap>,
  options: HonoAdapterOptions<TEventMap>,
): (c: HonoContext) => Promise<Response> {
  const handler = createWebhookHandler(provider, { secret: options.secret });

  return async (c: HonoContext) => {
    try {
      const rawBody = await c.req.text();
      const headers: Record<string, string> = {};
      c.req.raw.headers.forEach((value, key) => {
        headers[key.toLowerCase()] = value;
      });
      const event = handler.verifyAndParse(headers, rawBody);
      await options.onEvent(event);
      return c.json({ received: true }, 200);
    } catch (error) {
      return c.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Webhook verification failed",
        },
        400,
      );
    }
  };
}
