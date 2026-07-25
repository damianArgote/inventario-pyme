import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ClientsRepository } from './repositories/clients.repository.js';
import { Client } from '@prisma/client';

@Injectable()
export class ClientsService {
  constructor(private readonly clientsRepository: ClientsRepository) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    city?: string;
    active?: boolean;
  }): Promise<{
    data: Client[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { taxId: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    if (params.city) {
      where.city = { contains: params.city, mode: 'insensitive' };
    }

    if (params.active !== undefined) {
      where.active = params.active;
    }

    const [data, total] = await Promise.all([
      this.clientsRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { name: 'asc' },
      }),
      this.clientsRepository.count(where),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<Client> {
    const client = await this.clientsRepository.findById(id);
    if (!client) {
      throw new NotFoundException(`Client with ID "${id}" not found`);
    }
    return client;
  }

  async create(data: {
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    taxId?: string;
    creditLimit?: number;
    notes?: string;
  }): Promise<Client> {
    return this.clientsRepository.create({
      ...data,
      creditLimit: data.creditLimit ?? 0,
    });
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      taxId: string;
      creditLimit: number;
      notes: string;
      active: boolean;
    }>,
  ): Promise<Client> {
    await this.findById(id);

    if (data.creditLimit !== undefined && data.creditLimit < 0) {
      throw new BadRequestException('Credit limit must be >= 0');
    }

    return this.clientsRepository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    const client = await this.findById(id);

    const balance = Number(client.balance);
    if (balance > 0) {
      throw new BadRequestException(
        'Cannot delete client with pending balance. Settle balance first.',
      );
    }

    await this.clientsRepository.softDelete(id);
  }
}
