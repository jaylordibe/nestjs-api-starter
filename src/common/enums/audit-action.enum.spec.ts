import { existsSync, readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { AuditAction } from './audit-action.enum';

// `AuditEntry.action: AuditAction` proves every written action is declared.
// This proves the other half: nothing is declared that no code writes. It reads `src/` for `AuditAction.<MEMBER>` references, the only way an
// action reaches the writer. A reference inside a `.auditLog` read query
// reads rows back rather than writing one (every write goes through
// `AuditService`), so it counts as neither.

const SOURCE_ROOT = resolve(__dirname, '../..');
const ENUM_FILE = resolve(__dirname, 'audit-action.enum.ts');

function typeScriptFilesUnder(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return typeScriptFilesUnder(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts')
      ? [path]
      : [];
  });
}

// The [start, end) spans of every `.auditLog` READ call's arguments,
// found by balancing parentheses from the opening one.
function auditLogQuerySpans(source: string): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  for (const match of source.matchAll(
    /\.auditLog\.(?:find\w*|count|aggregate|groupBy)\(/g,
  )) {
    const start = (match.index ?? 0) + match[0].length;
    let depth = 1;
    let position = start;
    while (position < source.length && depth > 0) {
      if (source[position] === '(') depth += 1;
      else if (source[position] === ')') depth -= 1;
      position += 1;
    }
    spans.push([start, position]);
  }
  return spans;
}

export function writtenAuditActionMembers(
  sources: readonly string[],
): Set<string> {
  const members = new Set<string>();
  for (const source of sources) {
    const querySpans = auditLogQuerySpans(source);
    for (const match of source.matchAll(/\bAuditAction\.([A-Z0-9_]+)\b/g)) {
      const offset = match.index ?? 0;
      const isQuery = querySpans.some(
        ([start, end]) => offset >= start && offset < end,
      );
      if (match[1] && !isQuery) members.add(match[1]);
    }
  }
  return members;
}

const MEMBER_BY_VALUE = new Map(
  Object.entries(AuditAction).map(([member, value]) => [value, member]),
);

describe('AuditAction', () => {
  const written = writtenAuditActionMembers(
    typeScriptFilesUnder(SOURCE_ROOT)
      .filter((path) => path !== ENUM_FILE)
      .map((path) => readFileSync(path, 'utf8')),
  );

  it('has unique values of the form `namespace.rest`', () => {
    const values = Object.values(AuditAction);
    expect(new Set(values).size).toBe(values.length);
    for (const value of values) {
      expect(value).toMatch(/^[a-z_]+(\.[a-z_]+)+$/);
    }
  });

  it('declares only actions some code writes', () => {
    const unwritten = Object.values(AuditAction)
      .map((value) => MEMBER_BY_VALUE.get(value))
      .filter((member) => member && !written.has(member));
    // An action no longer written is deleted from the enum.
    expect(unwritten).toEqual([]);
  });

  it('counts the ways code writes an action, and not a query reading one back', () => {
    expect(
      writtenAuditActionMembers([
        'await this.auditService.record({ action: AuditAction.PLAIN });',
        'action: existing ? AuditAction.CHOSEN : AuditAction.X,',
        'this.transition(id, ability, actorId, { auditAction: AuditAction.PASSED_ON })',
        "await transaction.auditLog.count({ where: { action: AuditAction.READ_BACK, metadata: { path: ['id'] } } });",
        'this.prisma.auditLog.findFirst({ where: { action: AuditAction.ALSO_READ } })',
        'this.prisma.auditLog.create({ data: { action: AuditAction.DIRECT } })',
      ]),
    ).toEqual(new Set(['PLAIN', 'CHOSEN', 'X', 'PASSED_ON', 'DIRECT']));
  });
});
