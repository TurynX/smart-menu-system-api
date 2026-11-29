import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/lib/repository/prisma.service';
import { OrderEntity } from 'src/order/domain/entities/order.entity';
import { OrderPort } from 'src/order/domain/ports/order.port';

@Injectable()
export class OrderRepository implements OrderPort {
  constructor(private readonly prisma: PrismaService) {}

  mapToEntity(order: any) {
    return new OrderEntity(
      order.id,
      order.userId,
      order.sessionId,
      order.createdAt,
    );
  }

  async createOrder(
    userId: string,
    sessionId: string,
    products: [string, number][],
  ) {
    try {
      const order = await this.prisma.order.create({
        userId,
        sessionId,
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

  async findOrdersByUser(userId: string) {
    try {
      const order = await this.prisma.order.where({ userId }).first();

      return this.mapToEntity(order);
    } catch (error: any) {
      console.log(error);
      throw new BadRequestException('Error finding order');
    }
  }
}
