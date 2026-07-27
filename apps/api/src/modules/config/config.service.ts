import { Injectable } from '@nestjs/common';
import { ConfigRepository } from './repositories/config.repository.js';
import { UpdateConfigDto } from './dto/update-config.dto.js';
import { BusinessConfig } from '@prisma/client';

@Injectable()
export class ConfigService {
  constructor(private readonly configRepository: ConfigRepository) {}

  async getConfig(): Promise<BusinessConfig> {
    const config = await this.configRepository.findFirst();

    if (!config) {
      return this.configRepository.upsert({
        businessName: 'Mi Empresa',
        taxConfig: { rates: [], includedInPrice: false },
        currency: { code: 'ARS', symbol: '$', name: 'Peso Argentino' },
        fiscalData: {},
      });
    }

    return config;
  }

  async updateConfig(dto: UpdateConfigDto): Promise<BusinessConfig> {
    const data: Record<string, unknown> = {};

    if (dto.businessName !== undefined) data.businessName = dto.businessName;
    if (dto.logo !== undefined) data.logo = dto.logo;
    if (dto.taxConfig !== undefined) data.taxConfig = dto.taxConfig;
    if (dto.currency !== undefined) data.currency = dto.currency;
    if (dto.address !== undefined) data.address = dto.address;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.fiscalData !== undefined) data.fiscalData = dto.fiscalData;

    return this.configRepository.upsert(
      data as import('@prisma/client').Prisma.BusinessConfigUpdateInput,
    );
  }
}
