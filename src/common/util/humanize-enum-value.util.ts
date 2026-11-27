// A display label from a snake_case enum value: splits on `_` and title-cases
// each part — `smart_watch` → `Smart Watch`. The fallback when an enum option
// has no authored label; a value needing casing the title-case cannot produce
// (`ios` → `Ios`, not `iOS`) supplies its label through a meta map instead.
export function humanizeEnumValue(value: string): string {
  return value
    .split('_')
    .map((part) =>
      part.length === 0
        ? ''
        : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
    )
    .join(' ');
}

// ── Namespaced values (`namespace.rest_of_the_key`) ──────────────────────────
// `AuditAction` values are dotted (`user.role_assigned`), and
// `humanizeEnumValue` alone would render "User.role Assigned". A dotted value is
// split instead into what a picker wants: a stable grouping key and a label for
// the option itself. The split is on the FIRST dot, so a three-segment value
// lands sensibly too:
//   user.role_assigned     → namespace `user`, label `Role Assigned`
//   user.created.by_admin  → namespace `user`, label `Created By Admin`

// The grouping key: everything before the first dot, RAW (not humanized), so a
// client groups on a stable identifier. A value with no dot is its own
// namespace.
export function enumValueNamespace(value: string): string {
  const firstDotIndex = value.indexOf('.');
  return firstDotIndex === -1 ? value : value.slice(0, firstDotIndex);
}

// The option label: everything after the first dot, any further dots read as
// word breaks. The whole value when there is no dot.
export function humanizeNamespacedEnumValue(value: string): string {
  const firstDotIndex = value.indexOf('.');
  const remainder =
    firstDotIndex === -1 ? value : value.slice(firstDotIndex + 1);
  return humanizeEnumValue(remainder.split('.').join('_'));
}
