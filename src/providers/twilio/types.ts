export interface TwilioEventMap {
  "message.received": TwilioMessagePayload;
  "message.sent": TwilioMessagePayload;
  "message.delivered": TwilioMessagePayload;
  "message.failed": TwilioMessagePayload;
  "call.initiated": TwilioCallPayload;
  "call.ringing": TwilioCallPayload;
  "call.answered": TwilioCallPayload;
  "call.completed": TwilioCallPayload;
  "call.busy": TwilioCallPayload;
  "call.no-answer": TwilioCallPayload;
  "call.failed": TwilioCallPayload;
  [key: string]: unknown;
}

export interface TwilioMessagePayload {
  MessageSid: string;
  AccountSid: string;
  From: string;
  To: string;
  Body: string;
  NumMedia: string;
  MessageStatus?: string;
  [key: string]: unknown;
}

export interface TwilioCallPayload {
  CallSid: string;
  AccountSid: string;
  From: string;
  To: string;
  CallStatus: string;
  Direction: string;
  Duration?: string;
  [key: string]: unknown;
}
