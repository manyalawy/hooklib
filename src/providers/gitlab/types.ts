export interface GitLabEventMap {
  push: GitLabPushPayload;
  merge_request: GitLabMergeRequestPayload;
  issue: GitLabIssuePayload;
  pipeline: GitLabPipelinePayload;
  tag_push: GitLabTagPushPayload;
  note: GitLabNotePayload;
  build: GitLabBuildPayload;
  wiki_page: GitLabWikiPagePayload;
  [key: string]: unknown;
}

export interface GitLabPushPayload {
  object_kind: "push";
  ref: string;
  before: string;
  after: string;
  user_name: string;
  user_id: number;
  project: GitLabProject;
  commits: Array<{
    id: string;
    message: string;
    author: { name: string; email: string };
    url: string;
  }>;
  total_commits_count: number;
  [key: string]: unknown;
}

export interface GitLabMergeRequestPayload {
  object_kind: "merge_request";
  user: GitLabUser;
  project: GitLabProject;
  object_attributes: {
    id: number;
    iid: number;
    title: string;
    state: string;
    action: string;
    source_branch: string;
    target_branch: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface GitLabIssuePayload {
  object_kind: "issue";
  user: GitLabUser;
  project: GitLabProject;
  object_attributes: {
    id: number;
    iid: number;
    title: string;
    state: string;
    action: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface GitLabPipelinePayload {
  object_kind: "pipeline";
  object_attributes: {
    id: number;
    ref: string;
    status: string;
    stages: string[];
    [key: string]: unknown;
  };
  user: GitLabUser;
  project: GitLabProject;
  builds: Array<{
    id: number;
    stage: string;
    name: string;
    status: string;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

export interface GitLabTagPushPayload {
  object_kind: "tag_push";
  ref: string;
  before: string;
  after: string;
  user_name: string;
  user_id: number;
  project: GitLabProject;
  [key: string]: unknown;
}

export interface GitLabNotePayload {
  object_kind: "note";
  user: GitLabUser;
  project: GitLabProject;
  object_attributes: {
    id: number;
    note: string;
    noteable_type: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface GitLabBuildPayload {
  object_kind: "build";
  ref: string;
  build_id: number;
  build_name: string;
  build_stage: string;
  build_status: string;
  project_name: string;
  [key: string]: unknown;
}

export interface GitLabWikiPagePayload {
  object_kind: "wiki_page";
  user: GitLabUser;
  project: GitLabProject;
  wiki: {
    web_url: string;
    [key: string]: unknown;
  };
  object_attributes: {
    title: string;
    action: string;
    slug: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface GitLabProject {
  id: number;
  name: string;
  web_url: string;
  namespace: string;
  path_with_namespace: string;
  [key: string]: unknown;
}

export interface GitLabUser {
  id: number;
  name: string;
  username: string;
  email: string;
  [key: string]: unknown;
}
