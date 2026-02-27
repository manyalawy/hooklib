export interface LinearEventMap {
  Issue: LinearIssuePayload;
  Comment: LinearCommentPayload;
  Project: LinearProjectPayload;
  Cycle: LinearCyclePayload;
  IssueLabel: LinearIssueLabelPayload;
  Reaction: LinearReactionPayload;
  ProjectUpdate: LinearProjectUpdatePayload;
  [key: string]: unknown;
}

export interface LinearIssuePayload {
  action: string;
  type: "Issue";
  data: {
    id: string;
    title: string;
    description: string | null;
    state: { id: string; name: string; type: string };
    assignee: LinearUser | null;
    priority: number;
    team: { id: string; key: string; name: string };
    labels: Array<{ id: string; name: string }>;
    [key: string]: unknown;
  };
  url: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface LinearCommentPayload {
  action: string;
  type: "Comment";
  data: {
    id: string;
    body: string;
    issue: { id: string; title: string };
    user: LinearUser;
    [key: string]: unknown;
  };
  url: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface LinearProjectPayload {
  action: string;
  type: "Project";
  data: {
    id: string;
    name: string;
    description: string | null;
    state: string;
    lead: LinearUser | null;
    [key: string]: unknown;
  };
  url: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface LinearCyclePayload {
  action: string;
  type: "Cycle";
  data: {
    id: string;
    number: number;
    name: string | null;
    startsAt: string;
    endsAt: string;
    team: { id: string; key: string; name: string };
    [key: string]: unknown;
  };
  url: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface LinearIssueLabelPayload {
  action: string;
  type: "IssueLabel";
  data: {
    id: string;
    name: string;
    color: string;
    [key: string]: unknown;
  };
  url: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface LinearReactionPayload {
  action: string;
  type: "Reaction";
  data: {
    id: string;
    emoji: string;
    user: LinearUser;
    [key: string]: unknown;
  };
  url: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface LinearProjectUpdatePayload {
  action: string;
  type: "ProjectUpdate";
  data: {
    id: string;
    body: string;
    user: LinearUser;
    [key: string]: unknown;
  };
  url: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface LinearUser {
  id: string;
  name: string;
  email: string;
  [key: string]: unknown;
}
