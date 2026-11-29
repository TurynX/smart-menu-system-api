import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { db } from '../../prisma/db';

export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public readonly client = db;

  get user() {
    return this.client.orm.public.User;
  }

  get product() {
    return this.client.orm.public.Product;
  }

  get session() {
    return this.client.orm.public.Session;
  }

  get order() {
    return this.client.orm.public.Order;
  }

  get orderItem() {
    return this.client.orm.public.OrderItem;
  }

  async onModuleInit() {
    await this.client.connect();
  }

  async onModuleDestroy() {
    await this.client.close();
  }
}
