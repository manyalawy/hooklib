export interface ClerkEventMap {
  "user.created": ClerkUser;
  "user.updated": ClerkUser;
  "user.deleted": ClerkDeletedResource;
  "session.created": ClerkSession;
  "session.ended": ClerkSession;
  "session.removed": ClerkSession;
  "organization.created": ClerkOrganization;
  "organization.updated": ClerkOrganization;
  "organization.deleted": ClerkDeletedResource;
  "organizationMembership.created": ClerkOrganizationMembership;
  "organizationMembership.updated": ClerkOrganizationMembership;
  "organizationMembership.deleted": ClerkDeletedResource;
  "email.created": ClerkEmail;
  [key: string]: unknown;
}

export interface ClerkUser {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email_addresses: Array<{
    id: string;
    email_address: string;
  }>;
  primary_email_address_id: string | null;
  [key: string]: unknown;
}

export interface ClerkSession {
  id: string;
  user_id: string;
  status: string;
  [key: string]: unknown;
}

export interface ClerkOrganization {
  id: string;
  name: string;
  slug: string;
  [key: string]: unknown;
}

export interface ClerkOrganizationMembership {
  id: string;
  organization: { id: string; name: string };
  public_user_data: { user_id: string };
  role: string;
  [key: string]: unknown;
}

export interface ClerkEmail {
  id: string;
  to_email_address: string;
  [key: string]: unknown;
}

export interface ClerkDeletedResource {
  id: string;
  deleted: boolean;
  [key: string]: unknown;
}
