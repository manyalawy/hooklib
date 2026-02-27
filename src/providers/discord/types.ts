export interface DiscordEventMap {
  PING: DiscordPingPayload;
  MESSAGE_CREATE: DiscordMessagePayload;
  MESSAGE_UPDATE: DiscordMessagePayload;
  MESSAGE_DELETE: DiscordMessageDeletePayload;
  INTERACTION_CREATE: DiscordInteractionPayload;
  GUILD_MEMBER_ADD: DiscordGuildMemberPayload;
  GUILD_MEMBER_REMOVE: DiscordGuildMemberPayload;
  GUILD_CREATE: DiscordGuildPayload;
  CHANNEL_CREATE: DiscordChannelPayload;
  [key: string]: unknown;
}

export interface DiscordPingPayload {
  type: 1;
  [key: string]: unknown;
}

export interface DiscordMessagePayload {
  id: string;
  channel_id: string;
  guild_id?: string;
  author: DiscordUser;
  content: string;
  timestamp: string;
  [key: string]: unknown;
}

export interface DiscordMessageDeletePayload {
  id: string;
  channel_id: string;
  guild_id?: string;
  [key: string]: unknown;
}

export interface DiscordInteractionPayload {
  id: string;
  type: number;
  application_id: string;
  data?: {
    id: string;
    name: string;
    type: number;
    [key: string]: unknown;
  };
  guild_id?: string;
  channel_id?: string;
  member?: DiscordGuildMember;
  user?: DiscordUser;
  [key: string]: unknown;
}

export interface DiscordGuildMemberPayload {
  guild_id: string;
  user: DiscordUser;
  roles: string[];
  joined_at: string;
  [key: string]: unknown;
}

export interface DiscordGuildPayload {
  id: string;
  name: string;
  owner_id: string;
  [key: string]: unknown;
}

export interface DiscordChannelPayload {
  id: string;
  type: number;
  guild_id?: string;
  name?: string;
  [key: string]: unknown;
}

export interface DiscordUser {
  id: string;
  username: string;
  discriminator: string;
  [key: string]: unknown;
}

export interface DiscordGuildMember {
  user: DiscordUser;
  roles: string[];
  joined_at: string;
  [key: string]: unknown;
}
