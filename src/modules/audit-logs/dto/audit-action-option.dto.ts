import { EnumOptionDto } from '../../enums/dto/enum-option.dto';

// One audit action in `GET /api/audit-logs/actions`: the `/enums` option shape
// plus the action's group. `value` stays a plain string in the schema, never an
// enum, so a new action changes no client's generated types.
export class AuditActionOptionDto extends EnumOptionDto {
  /**
   * The action's namespace, the part of `value` before the first dot
   * (`user` for `user.role_assigned`). A stable key to group options on;
   * `label` names the option within its group.
   */
  group!: string;

  constructor(init: {
    value: string;
    label: string;
    description?: string;
    sortOrder: number;
    group: string;
  }) {
    super(init);
    this.group = init.group;
  }
}
