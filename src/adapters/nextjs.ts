import { createWebhookHandler } from "../core/verify.js";
import type { WebhookEvent, WebhookProvider } from "../core/types.js";

export interface NextjsAdapterOptions<
  TEventMap extends Record<string, unknown>,
> {
  secret: string;
  onEvent: (event: WebhookEvent<TEventMap>) => void | Promise<void>;
}

/**
 * Minimal Request interface compatible with Next.js App Router's Request.
 */
interface WebRequest {
  headers: Headers | Record<string, string>;
  text(): Promise<string>;
}

/**
 * Create a Next.js App Router route handler for webhook verification.
 *
 * @example
 * ```ts
 * // app/api/webhooks/stripe/route.ts
 * import { nextjsAdapter } from "hookkit/adapters/nextjs";
 * import { stripe } from "hookkit/providers/stripe";
 *
 * export const POST = nextjsAdapter(stripe, {
 *   secret: process.env.STRIPE_WEBHOOK_SECRET!,
 *   onEvent: async (event) => {
 *     console.log(event.type, event.data);
 *   },
 * });
 * ```
 */
export function nextjsAdapter<TEventMap extends Record<string, unknown>>(
  provider: WebhookProvider<TEventMap>,
  options: NextjsAdapterOptions<TEventMap>,
): (req: WebRequest) => Promise<Response> {
  const handler = createWebhookHandler(provider, { secret: options.secret });

  return async (req: WebRequest) => {
    try {
      const rawBody = await req.text();
      const headers = headersToRecord(req.headers);
      const event = handler.verifyAndParse(headers, rawBody);
      await options.onEvent(event);
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      return new Response(
        JSON.stringify({
          error:
            error instanceof Error
              ? error.message
              : "Webhook verification failed",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
  };
}

function headersToRecord(
  headers: Headers | Record<string, string>,
): Record<string, string> {
  if (headers instanceof Headers) {
    const record: Record<string, string> = {};
    headers.forEach((value, key) => {
      record[key.toLowerCase()] = value;
    });
    return record;
  }
  // Already a plain object
  const record: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    record[key.toLowerCase()] = value;
  }
  return record;
}
