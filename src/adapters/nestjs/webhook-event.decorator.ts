import { WEBHOOK_EVENT_KEY } from "./webhook.guard.js";
import type { WebhookEvent } from "../../core/types.js";

/**
 * NestJS parameter decorator that extracts the verified webhook event
 * from the request. Must be used with `createWebhookGuard`.
 *
 * @example
 * ```ts
 * @Post("stripe")
 * @UseGuards(StripeWebhookGuard)
 * handleStripe(@WebhookEvent() event: WebhookEvent<StripeEventMap>) {
 *   console.log(event.type, event.data);
 * }
 * ```
 */
export function WebhookEventDecorator() {
  return (_target: unknown, _propertyKey: string | symbol, parameterIndex: number) => {
    // Store metadata for NestJS custom decorator resolution.
    // In NestJS, this would typically use createParamDecorator, but since we
    // can't depend on @nestjs/common, we provide a helper function instead.
    return {
      parameterIndex,
      factory: (request: Record<string, unknown>): WebhookEvent | undefined => {
        return request[WEBHOOK_EVENT_KEY] as WebhookEvent | undefined;
      },
    };
  };
}

/**
 * Helper function to extract the webhook event from a NestJS request object.
 * Use this when the decorator approach doesn't fit your architecture.
 *
 * @example
 * ```ts
 * @Post("stripe")
 * @UseGuards(StripeWebhookGuard)
 * handleStripe(@Req() req: Request) {
 *   const event = getWebhookEvent(req);
 *   console.log(event.type, event.data);
 * }
 * ```
 */
export function getWebhookEvent<
  TEventMap extends Record<string, unknown> = Record<string, unknown>,
>(request: Record<string, unknown>): WebhookEvent<TEventMap> {
  const event = request[WEBHOOK_EVENT_KEY];
  if (!event) {
    throw new Error(
      "No webhook event found on request. Ensure WebhookGuard is applied.",
    );
  }
  return event as WebhookEvent<TEventMap>;
}
