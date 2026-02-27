export interface GitHubEventMap {
  push: GitHubPushPayload;
  pull_request: GitHubPullRequestPayload;
  issues: GitHubIssuePayload;
  issue_comment: GitHubIssueCommentPayload;
  create: GitHubCreatePayload;
  delete: GitHubDeletePayload;
  release: GitHubReleasePayload;
  star: GitHubStarPayload;
  ping: GitHubPingPayload;
  [key: string]: unknown;
}

export interface GitHubPushPayload {
  ref: string;
  before: string;
  after: string;
  commits: Array<{
    id: string;
    message: string;
    author: { name: string; email: string };
  }>;
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubPullRequestPayload {
  action: string;
  number: number;
  pull_request: {
    id: number;
    title: string;
    state: string;
    user: GitHubUser;
    [key: string]: unknown;
  };
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubIssuePayload {
  action: string;
  issue: {
    id: number;
    number: number;
    title: string;
    state: string;
    user: GitHubUser;
    [key: string]: unknown;
  };
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubIssueCommentPayload {
  action: string;
  comment: { id: number; body: string; user: GitHubUser };
  issue: { id: number; number: number; title: string };
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubCreatePayload {
  ref: string;
  ref_type: string;
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubDeletePayload {
  ref: string;
  ref_type: string;
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubReleasePayload {
  action: string;
  release: {
    id: number;
    tag_name: string;
    name: string;
    body: string;
    [key: string]: unknown;
  };
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubStarPayload {
  action: string;
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubPingPayload {
  zen: string;
  hook_id: number;
  repository: GitHubRepository;
  sender: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  owner: GitHubUser;
  [key: string]: unknown;
}

export interface GitHubUser {
  login: string;
  id: number;
  [key: string]: unknown;
}
