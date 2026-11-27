// ── The audit-log vocabulary ────────────────────────────────────────────────
// The actions this API records now. `AuditEntry.action` is typed as this enum,
// so an action that is not declared does not compile. That type, not a
// convention, is what makes this file the single source of truth.
//
// The VALUE is what stored rows, the `action` filter and code reading rows back
// by action (`UsersService`) match on. Renaming a member is free; renaming a
// value orphans every existing row from its own name. Treat the strings as
// frozen. New actions follow `resource.verb`, with any variant carried in
// metadata rather than in the name; the few three-segment values
// (`user.created.by_admin`) are what is already in the table.
//
// What is worth recording is the AGENTS.md "Audit log" rule. An action no
// longer recorded is deleted from here; its old rows keep their value and are
// still found by search. `audit-action.enum.spec.ts` fails when a declared
// action is no longer written anywhere.
//
// Never put a password, code, token or secret in an action's metadata: audit
// metadata does not pass through the log redaction list.
export enum AuditAction {
  // ── app_version ─────────────────────────────────────────────────────────────
  APP_VERSION_CREATED = 'app_version.created',
  APP_VERSION_DELETED = 'app_version.deleted',
  APP_VERSION_UPDATED = 'app_version.updated',

  // ── auth ────────────────────────────────────────────────────────────────────
  AUTH_LOGOUT_ALL = 'auth.logout_all',
  AUTH_REFRESH_TOKEN_REPLAY_DETECTED = 'auth.refresh_token.replay_detected',

  // ── password ────────────────────────────────────────────────────────────────
  PASSWORD_RESET_BY_ADMIN = 'password.reset.by_admin',
  PASSWORD_RESET_COMPLETED = 'password.reset.completed',

  // ── queue_job ───────────────────────────────────────────────────────────────
  QUEUE_JOB_CANCELLED = 'queue_job.cancelled',
  QUEUE_JOB_RETRIED = 'queue_job.retried',

  // ── turnstile ───────────────────────────────────────────────────────────────
  TURNSTILE_VERIFICATION_BYPASSED = 'turnstile.verification_bypassed',

  // ── user ────────────────────────────────────────────────────────────────────
  USER_CREATED_BY_ADMIN = 'user.created.by_admin',
  USER_EMAIL_CHANGED = 'user.email_changed',
  USER_GDPR_ERASED = 'user.gdpr_erased',
  USER_REGISTERED = 'user.registered',
  USER_REGISTRATION_ATTEMPTED_EXISTING = 'user.registration_attempted_existing',
  USER_ROLE_ASSIGNED = 'user.role_assigned',
  USER_ROLE_REVOKED = 'user.role_revoked',
  USER_SELF_DELETED = 'user.self_deleted',
  USER_SESSIONS_REVOKED_BY_SUPPORT = 'user.sessions_revoked_by_support',
  USER_SOFT_DELETED_BY_ADMIN = 'user.soft_deleted.by_admin',
  USER_UPDATED_BY_ADMIN = 'user.updated.by_admin',

  // ── workspace ───────────────────────────────────────────────────────────────
  WORKSPACE_SOFT_DELETED = 'workspace.soft_deleted',

  // ── workspace_invitation ────────────────────────────────────────────────────
  WORKSPACE_INVITATION_ACCEPTED = 'workspace_invitation.accepted',
  WORKSPACE_INVITATION_CREATED = 'workspace_invitation.created',

  // ── workspace_membership ────────────────────────────────────────────────────
  WORKSPACE_MEMBERSHIP_ADDED = 'workspace_membership.added',
  WORKSPACE_MEMBERSHIP_ENDED = 'workspace_membership.ended',
  WORKSPACE_MEMBERSHIP_OWNERSHIP_TRANSFERRED = 'workspace_membership.ownership_transferred',
  WORKSPACE_MEMBERSHIP_REACTIVATED = 'workspace_membership.reactivated',
  WORKSPACE_MEMBERSHIP_ROLE_CHANGED = 'workspace_membership.role_changed',
  WORKSPACE_MEMBERSHIP_SUSPENDED = 'workspace_membership.suspended',
}
