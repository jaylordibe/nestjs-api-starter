import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';
import { AuditLogsService } from './audit-logs.service';
import { AuditActionOptionDto } from './dto/audit-action-option.dto';
import { AuditLogQueryDto } from './dto/audit-log-query.dto';
import { AuditLogResponseDto } from './dto/audit-log-response.dto';

// The audit trail is platform-wide and reveals who did what to whom, and from
// which IP and device, so it is strictly administrative: Platform Admin and
// Platform Engineer hold `read AuditLog`; the two support roles deliberately do
// not (see the catalog), and nobody else does. No self-service view — a user's
// own audit rows still name other actors.
@ApiTags('Audit Logs')
@Controller('audit-logs')
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @RequirePermission('read', 'AuditLog', { isAdministrative: true })
  @ApiPaginatedResponse(AuditLogResponseDto)
  async findPaginated(
    @Query() query: AuditLogQueryDto,
  ): Promise<PaginatedResponseDto<AuditLogResponseDto>> {
    const { data, meta } = await this.auditLogsService.findPaginated(query);
    return { data: data.map((row) => new AuditLogResponseDto(row)), meta };
  }

  // Every action this API can record, for an admin's action filter. Under the
  // same rule as the trail: the list is the platform's detection vocabulary,
  // so it is never on the public `/enums` aggregate. Declared before `:id`,
  // which would otherwise take `actions` as an id and refuse it as not a UUID.
  @Get('actions')
  @RequirePermission('read', 'AuditLog', { isAdministrative: true })
  @ApiOkResponse({ type: AuditActionOptionDto, isArray: true })
  findActions(): readonly AuditActionOptionDto[] {
    return this.auditLogsService.findActions();
  }

  @Get(':id')
  @RequirePermission('read', 'AuditLog', { isAdministrative: true })
  @ApiOkResponse({ type: AuditLogResponseDto })
  async findById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<AuditLogResponseDto> {
    return new AuditLogResponseDto(await this.auditLogsService.findById(id));
  }
}
