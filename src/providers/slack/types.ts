export interface SlackEventMap {
  message: SlackMessagePayload;
  app_mention: SlackAppMentionPayload;
  reaction_added: SlackReactionAddedPayload;
  reaction_removed: SlackReactionRemovedPayload;
  channel_created: SlackChannelCreatedPayload;
  channel_deleted: SlackChannelDeletedPayload;
  member_joined_channel: SlackMemberJoinedChannelPayload;
  member_left_channel: SlackMemberLeftChannelPayload;
  team_join: SlackTeamJoinPayload;
  url_verification: SlackUrlVerificationPayload;
  [key: string]: unknown;
}

export interface SlackMessagePayload {
  type: "message";
  channel: string;
  user: string;
  text: string;
  ts: string;
  team: string;
  [key: string]: unknown;
}

export interface SlackAppMentionPayload {
  type: "app_mention";
  channel: string;
  user: string;
  text: string;
  ts: string;
  [key: string]: unknown;
}

export interface SlackReactionAddedPayload {
  type: "reaction_added";
  user: string;
  reaction: string;
  item: { type: string; channel: string; ts: string };
  event_ts: string;
  [key: string]: unknown;
}

export interface SlackReactionRemovedPayload {
  type: "reaction_removed";
  user: string;
  reaction: string;
  item: { type: string; channel: string; ts: string };
  event_ts: string;
  [key: string]: unknown;
}

export interface SlackChannelCreatedPayload {
  type: "channel_created";
  channel: {
    id: string;
    name: string;
    creator: string;
  };
  [key: string]: unknown;
}

export interface SlackChannelDeletedPayload {
  type: "channel_deleted";
  channel: string;
  [key: string]: unknown;
}

export interface SlackMemberJoinedChannelPayload {
  type: "member_joined_channel";
  user: string;
  channel: string;
  team: string;
  [key: string]: unknown;
}

export interface SlackMemberLeftChannelPayload {
  type: "member_left_channel";
  user: string;
  channel: string;
  team: string;
  [key: string]: unknown;
}

export interface SlackTeamJoinPayload {
  type: "team_join";
  user: {
    id: string;
    name: string;
    real_name: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface SlackUrlVerificationPayload {
  type: "url_verification";
  challenge: string;
  token: string;
  [key: string]: unknown;
}
