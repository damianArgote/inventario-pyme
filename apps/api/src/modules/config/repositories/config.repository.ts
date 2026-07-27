import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma, BusinessConfig } from '@prisma/client';

@Injectable()
export class ConfigRepository {
  constructor(private prisma: PrismaService) {}

  async findFirst(): Promise<BusinessConfig | null> {
    return this.prisma.businessConfig.findFirst();
  }

  async upsert(
    data: Prisma.BusinessConfigUpdateInput,
  ): Promise<BusinessConfig> {
    const existing = await this.findFirst();

    if (existing) {
      return this.prisma.businessConfig.update({
        where: { id: existing.id },
        data,
      });
    }

    return this.prisma.businessConfig.create({
      data: data as Prisma.BusinessConfigCreateInput,
    });
  }
}
