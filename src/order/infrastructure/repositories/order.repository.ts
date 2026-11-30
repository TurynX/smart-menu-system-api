import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/lib/repository/prisma.service';
import { OrderEntity } from 'src/order/domain/entities/order.entity';
import { OrderPort, OrderStatus } from 'src/order/domain/ports/order.port';
import { and } from '@prisma/orm-postgres/orm-client';

@Injectable()
export class OrderRepository implements OrderPort {
  constructor(private readonly prisma: PrismaService) {}

  mapToEntity(order: any) {
    return new OrderEntity(
      order.id,
      order.userId,
      order.sessionId,
      order.total,
      order.status,
      order.createdAt,
      order.user?.name,
    );
  }

  async createOrder(
    userId: string,
    sessionId: string,
    products: [string, number][],
    total: number,
  ) {
    try {
      const order = await this.prisma.order.create({
        userId,
        sessionId,
        total,
        items: (i) =>
          i.create(
            products.map((item) => ({ productId: item[0], quantity: item[1] })),
          ),
      });
      return this.mapToEntity(order);
    } catch (error: any) {
      console.log(error);
      if (error.sqlState === '23503') {
        if (error.constraint === 'OrderItem_productId_fkey') {
          throw new NotFoundException('Product not found');
        }
        if (error.constraint === 'Order_sessionId_fkey') {
          throw new NotFoundException('Session not found');
        }

        if (error.constrait === 'Order_userId_fkey') {
          throw new NotFoundException('User does not exists');
        }
      }
      throw new BadRequestException('Error creating order');
    }
  }

  async findAllOrders() {
    try {
      const brazilDateString = new Date().toLocaleDateString('en-CA', {
        timeZone: 'America/Sao_Paulo',
      });

      const startOfDay = new Date(`${brazilDateString}T00:00:00.000-03:00`);
      const endOfDay = new Date(`${brazilDateString}T23:59:59.999-03:00`);

      const orders = await this.prisma.order
        .where((o) =>
          and(
            o.createdAt.gte(startOfDay),
            o.createdAt.lte(endOfDay),
            o.status.neq(OrderStatus.DELIVERED),
          ),
        )
        .orderBy((o) => o.createdAt.asc())
        .include('user', (u) => u.select('name'))
        .all();

      return orders.map((o) => this.mapToEntity(o));
    } catch (error: any) {
      console.log(error);
      throw new BadRequestException('Error finding orders');
    }
  }

  async findOrdersByUser(userId: string) {
    try {
      const order = await this.prisma.order.where({ userId }).first();

      return this.mapToEntity(order);
    } catch (error: any) {
      console.log(error);
      throw new BadRequestException('Error finding order');
    }
  }

  async findOrdersBySessionId(sessionId: string) {
    const orders = await this.prisma.order.where({ sessionId }).all();
    if (orders.length <= 0) throw new NotFoundException('No orders found');
    return orders.map((o) => this.mapToEntity(o));
  }

  async updateOrder(orderId: string, status: OrderStatus) {
    const order = await this.prisma.order
      .where({ id: orderId })
      .update({ status });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return this.mapToEntity(order);
  }
}
