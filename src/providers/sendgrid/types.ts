export interface SendGridEventMap {
  delivered: SendGridDeliveryEvent;
  bounce: SendGridBounceEvent;
  open: SendGridEngagementEvent;
  click: SendGridClickEvent;
  dropped: SendGridDroppedEvent;
  deferred: SendGridDeliveryEvent;
  processed: SendGridDeliveryEvent;
  spamreport: SendGridEngagementEvent;
  unsubscribe: SendGridEngagementEvent;
  group_unsubscribe: SendGridEngagementEvent;
  group_resubscribe: SendGridEngagementEvent;
  [key: string]: unknown;
}

export interface SendGridBaseEvent {
  email: string;
  timestamp: number;
  event: string;
  sg_event_id: string;
  sg_message_id: string;
  [key: string]: unknown;
}

export interface SendGridDeliveryEvent extends SendGridBaseEvent {
  response: string;
  ip: string;
  [key: string]: unknown;
}

export interface SendGridBounceEvent extends SendGridBaseEvent {
  reason: string;
  type: string;
  status: string;
  [key: string]: unknown;
}

export interface SendGridEngagementEvent extends SendGridBaseEvent {
  useragent: string;
  ip: string;
  [key: string]: unknown;
}

export interface SendGridClickEvent extends SendGridBaseEvent {
  url: string;
  useragent: string;
  ip: string;
  [key: string]: unknown;
}

export interface SendGridDroppedEvent extends SendGridBaseEvent {
  reason: string;
  [key: string]: unknown;
}
