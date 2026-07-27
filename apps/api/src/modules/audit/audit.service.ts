import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditRepository } from './repositories/audit.repository.js';
import { QueryAuditDto } from './dto/query-audit.dto.js';

@Injectable()
export class AuditService {
  constructor(private readonly auditRepository: AuditRepository) {}

  async findAll(params: QueryAuditDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (params.entity) {
      where.entity = { contains: params.entity, mode: 'insensitive' };
    }

    if (params.entityId) {
      where.entityId = params.entityId;
    }

    if (params.userId) {
      where.userId = params.userId;
    }

    if (params.action) {
      where.action = params.action;
    }

    if (params.startDate || params.endDate) {
      const timestamp: Record<string, Date> = {};
      if (params.startDate) timestamp.gte = new Date(params.startDate);
      if (params.endDate) timestamp.lte = new Date(params.endDate);
      where.timestamp = timestamp;
    }

    const [data, total] = await Promise.all([
      this.auditRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { timestamp: 'desc' },
      }),
      this.auditRepository.count(where),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string) {
    const auditLog = await this.auditRepository.findById(id);
    if (!auditLog) {
      throw new NotFoundException(`Audit log with ID "${id}" not found`);
    }
    return auditLog;
  }
}
