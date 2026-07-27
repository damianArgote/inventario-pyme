import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationsRepository } from './repositories/notifications.repository.js';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationsRepository: NotificationsRepository,
  ) {}

  async findAll(
    userId: string,
    params: {
      page?: number;
      limit?: number;
      type?: NotificationType;
      read?: boolean;
    },
  ) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { userId };

    if (params.type) {
      where.type = params.type;
    }

    if (params.read !== undefined) {
      where.read = params.read;
    }

    const [data, total] = await Promise.all([
      this.notificationsRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { createdAt: 'desc' },
      }),
      this.notificationsRepository.count(where),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationsRepository.countUnread(userId);
  }

  async markAsRead(userId: string, id: string) {
    const notification = await this.notificationsRepository.findById(id);

    if (!notification) {
      throw new NotFoundException(`Notification with ID "${id}" not found`);
    }

    if (notification.userId !== userId) {
      throw new NotFoundException(`Notification with ID "${id}" not found`);
    }

    return this.notificationsRepository.markAsRead(id);
  }

  async markAllAsRead(userId: string) {
    return this.notificationsRepository.markAllAsRead(userId);
  }

  async remove(userId: string, id: string) {
    const notification = await this.notificationsRepository.findById(id);

    if (!notification) {
      throw new NotFoundException(`Notification with ID "${id}" not found`);
    }

    if (notification.userId !== userId) {
      throw new NotFoundException(`Notification with ID "${id}" not found`);
    }

    return this.notificationsRepository.delete(id);
  }

  async createLowStockNotification(
    userId: string,
    productName: string,
    currentStock: number,
  ): Promise<void> {
    await this.notificationsRepository.create({
      user: { connect: { id: userId } },
      type: 'LOW_STOCK',
      title: 'Stock bajo',
      message: `El producto "${productName}" tiene stock bajo: ${currentStock} unidades restantes.`,
    });
  }
}
