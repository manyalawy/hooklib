export interface JiraEventMap {
  "jira:issue_created": JiraIssuePayload;
  "jira:issue_updated": JiraIssuePayload;
  "jira:issue_deleted": JiraIssuePayload;
  "comment_created": JiraCommentPayload;
  "comment_updated": JiraCommentPayload;
  "comment_deleted": JiraCommentPayload;
  "jira:worklog_updated": JiraWorklogPayload;
  "project_created": JiraProjectPayload;
  "project_updated": JiraProjectPayload;
  "project_deleted": JiraProjectPayload;
  "sprint_created": JiraSprintPayload;
  "sprint_started": JiraSprintPayload;
  "sprint_closed": JiraSprintPayload;
  "board_created": JiraBoardPayload;
  "board_updated": JiraBoardPayload;
  "board_deleted": JiraBoardPayload;
  [key: string]: unknown;
}

export interface JiraIssuePayload {
  webhookEvent: string;
  timestamp: number;
  user: JiraUser;
  issue: {
    id: string;
    key: string;
    self: string;
    fields: {
      summary: string;
      status: { name: string; id: string; [key: string]: unknown };
      issuetype: { name: string; id: string; [key: string]: unknown };
      priority: { name: string; id: string; [key: string]: unknown };
      assignee: JiraUser | null;
      reporter: JiraUser | null;
      project: { id: string; key: string; name: string; [key: string]: unknown };
      [key: string]: unknown;
    };
    [key: string]: unknown;
  };
  changelog?: {
    items: Array<{
      field: string;
      fromString: string | null;
      toString: string | null;
      [key: string]: unknown;
    }>;
  };
  [key: string]: unknown;
}

export interface JiraCommentPayload {
  webhookEvent: string;
  timestamp: number;
  user: JiraUser;
  issue: {
    id: string;
    key: string;
    fields: {
      summary: string;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  };
  comment: {
    id: string;
    body: string;
    author: JiraUser;
    updateAuthor: JiraUser;
    created: string;
    updated: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface JiraWorklogPayload {
  webhookEvent: string;
  timestamp: number;
  worklog: {
    id: string;
    issueId: string;
    author: JiraUser;
    timeSpentSeconds: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface JiraProjectPayload {
  webhookEvent: string;
  timestamp: number;
  project: {
    id: string;
    key: string;
    name: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface JiraSprintPayload {
  webhookEvent: string;
  timestamp: number;
  sprint: {
    id: number;
    name: string;
    state: string;
    startDate: string | null;
    endDate: string | null;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface JiraBoardPayload {
  webhookEvent: string;
  timestamp: number;
  board: {
    id: number;
    name: string;
    type: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface JiraUser {
  accountId: string;
  displayName: string;
  emailAddress?: string;
  active: boolean;
  [key: string]: unknown;
}
