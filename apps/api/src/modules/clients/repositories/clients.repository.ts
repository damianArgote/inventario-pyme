import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { Prisma, Client } from '@prisma/client';

@Injectable()
export class ClientsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ClientWhereInput;
    orderBy?: Prisma.ClientOrderByWithRelationInput;
  }): Promise<Client[]> {
    const { skip, take, where, orderBy } = params;
    return this.prisma.client.findMany({
      skip,
      take,
      where,
      orderBy: orderBy ?? { name: 'asc' },
    });
  }

  async count(where?: Prisma.ClientWhereInput): Promise<number> {
    return this.prisma.client.count({ where });
  }

  async findById(
    id: string,
  ): Promise<(Client & { _count: { sales: number } }) | null> {
    return this.prisma.client.findUnique({
      where: { id },
      include: {
        _count: { select: { sales: true } },
      },
    }) as Promise<(Client & { _count: { sales: number } }) | null>;
  }

  async create(data: Prisma.ClientCreateInput): Promise<Client> {
    return this.prisma.client.create({ data });
  }

  async update(id: string, data: Prisma.ClientUpdateInput): Promise<Client> {
    return this.prisma.client.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<Client> {
    return this.prisma.client.update({
      where: { id },
      data: { deletedAt: new Date(), active: false },
    });
  }
}
