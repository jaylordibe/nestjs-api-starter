import {
  enumValueNamespace,
  humanizeEnumValue,
  humanizeNamespacedEnumValue,
} from './humanize-enum-value.util';

describe('humanizeEnumValue', () => {
  it('title-cases each underscore-separated part', () => {
    expect(humanizeEnumValue('smart_watch')).toBe('Smart Watch');
    expect(humanizeEnumValue('ios')).toBe('Ios');
    expect(humanizeEnumValue('PENDING_REVIEW')).toBe('Pending Review');
  });
});

describe('enumValueNamespace', () => {
  it('is everything before the first dot, unhumanized', () => {
    expect(enumValueNamespace('user.role_assigned')).toBe('user');
    expect(enumValueNamespace('workspace_membership.role_changed')).toBe(
      'workspace_membership',
    );
    expect(enumValueNamespace('user.created.by_admin')).toBe('user');
  });

  it('is the whole value when there is no dot', () => {
    expect(enumValueNamespace('flat_value')).toBe('flat_value');
  });
});

describe('humanizeNamespacedEnumValue', () => {
  it('labels what follows the first dot, reading further dots as breaks', () => {
    expect(humanizeNamespacedEnumValue('user.role_assigned')).toBe(
      'Role Assigned',
    );
    expect(humanizeNamespacedEnumValue('user.created.by_admin')).toBe(
      'Created By Admin',
    );
    expect(
      humanizeNamespacedEnumValue('auth.refresh_token.replay_detected'),
    ).toBe('Refresh Token Replay Detected');
  });

  it('humanizes the whole value when there is no dot', () => {
    expect(humanizeNamespacedEnumValue('smart_watch')).toBe('Smart Watch');
  });
});
