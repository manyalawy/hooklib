export interface BitbucketEventMap {
  "repo:push": BitbucketPushPayload;
  "pullrequest:created": BitbucketPullRequestPayload;
  "pullrequest:updated": BitbucketPullRequestPayload;
  "pullrequest:approved": BitbucketPullRequestPayload;
  "pullrequest:unapproved": BitbucketPullRequestPayload;
  "pullrequest:fulfilled": BitbucketPullRequestPayload;
  "pullrequest:rejected": BitbucketPullRequestPayload;
  "pullrequest:comment_created": BitbucketPullRequestCommentPayload;
  "pullrequest:comment_updated": BitbucketPullRequestCommentPayload;
  "pullrequest:comment_deleted": BitbucketPullRequestCommentPayload;
  "repo:commit_status_created": BitbucketCommitStatusPayload;
  "repo:commit_status_updated": BitbucketCommitStatusPayload;
  "repo:commit_comment_created": BitbucketCommitCommentPayload;
  "issue:created": BitbucketIssuePayload;
  "issue:updated": BitbucketIssuePayload;
  "issue:comment_created": BitbucketIssueCommentPayload;
  [key: string]: unknown;
}

export interface BitbucketPushPayload {
  actor: BitbucketUser;
  repository: BitbucketRepository;
  push: {
    changes: Array<{
      old: { name: string; type: string; [key: string]: unknown } | null;
      new: { name: string; type: string; [key: string]: unknown } | null;
      commits: Array<{
        hash: string;
        message: string;
        author: { raw: string; user?: BitbucketUser };
        [key: string]: unknown;
      }>;
      [key: string]: unknown;
    }>;
  };
  [key: string]: unknown;
}

export interface BitbucketPullRequestPayload {
  actor: BitbucketUser;
  repository: BitbucketRepository;
  pullrequest: {
    id: number;
    title: string;
    state: string;
    author: BitbucketUser;
    source: { branch: { name: string }; repository: BitbucketRepository };
    destination: { branch: { name: string }; repository: BitbucketRepository };
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface BitbucketPullRequestCommentPayload {
  actor: BitbucketUser;
  repository: BitbucketRepository;
  pullrequest: {
    id: number;
    title: string;
    [key: string]: unknown;
  };
  comment: {
    id: number;
    content: { raw: string; html: string };
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface BitbucketCommitStatusPayload {
  actor: BitbucketUser;
  repository: BitbucketRepository;
  commit_status: {
    name: string;
    state: string;
    url: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface BitbucketCommitCommentPayload {
  actor: BitbucketUser;
  repository: BitbucketRepository;
  comment: {
    id: number;
    content: { raw: string; html: string };
    [key: string]: unknown;
  };
  commit: {
    hash: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface BitbucketIssuePayload {
  actor: BitbucketUser;
  repository: BitbucketRepository;
  issue: {
    id: number;
    title: string;
    state: string;
    priority: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface BitbucketIssueCommentPayload {
  actor: BitbucketUser;
  repository: BitbucketRepository;
  issue: {
    id: number;
    title: string;
    [key: string]: unknown;
  };
  comment: {
    id: number;
    content: { raw: string; html: string };
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface BitbucketRepository {
  uuid: string;
  name: string;
  full_name: string;
  owner: BitbucketUser;
  [key: string]: unknown;
}

export interface BitbucketUser {
  display_name: string;
  uuid: string;
  nickname: string;
  [key: string]: unknown;
}
