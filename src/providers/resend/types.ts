export interface ResendEventMap {
  "email.sent": ResendEmailPayload;
  "email.delivered": ResendEmailPayload;
  "email.delivery_delayed": ResendEmailPayload;
  "email.bounced": ResendEmailPayload;
  "email.complained": ResendEmailPayload;
  "email.opened": ResendEmailPayload;
  "email.clicked": ResendEmailPayload;
  [key: string]: unknown;
}

export interface ResendEmailPayload {
  created_at: string;
  email_id: string;
  from: string;
  to: string[];
  subject: string;
  [key: string]: unknown;
}
