export interface PostmarkEventMap {
  Delivery: PostmarkDeliveryPayload;
  Bounce: PostmarkBouncePayload;
  SpamComplaint: PostmarkSpamComplaintPayload;
  Open: PostmarkOpenPayload;
  Click: PostmarkClickPayload;
  SubscriptionChange: PostmarkSubscriptionChangePayload;
  [key: string]: unknown;
}

export interface PostmarkDeliveryPayload {
  RecordType: "Delivery";
  MessageID: string;
  Recipient: string;
  Tag: string;
  DeliveredAt: string;
  ServerID: number;
  [key: string]: unknown;
}

export interface PostmarkBouncePayload {
  RecordType: "Bounce";
  MessageID: string;
  Type: string;
  TypeCode: number;
  Name: string;
  Email: string;
  BouncedAt: string;
  Description: string;
  [key: string]: unknown;
}

export interface PostmarkSpamComplaintPayload {
  RecordType: "SpamComplaint";
  MessageID: string;
  Email: string;
  BouncedAt: string;
  [key: string]: unknown;
}

export interface PostmarkOpenPayload {
  RecordType: "Open";
  MessageID: string;
  Recipient: string;
  ReceivedAt: string;
  UserAgent: string;
  OS: { Name: string; Family: string };
  [key: string]: unknown;
}

export interface PostmarkClickPayload {
  RecordType: "Click";
  MessageID: string;
  Recipient: string;
  ReceivedAt: string;
  ClickLocation: string;
  OriginalLink: string;
  UserAgent: string;
  OS: { Name: string; Family: string };
  [key: string]: unknown;
}

export interface PostmarkSubscriptionChangePayload {
  RecordType: "SubscriptionChange";
  MessageID: string;
  Recipient: string;
  ChangedAt: string;
  SuppressSending: boolean;
  [key: string]: unknown;
}
