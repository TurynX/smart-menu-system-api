import { OrderEntity } from '../entities/order.entity';

export abstract class OrderPort {
  abstract createOrder(
    userId: string,
    sessionId: string,
    products: [string, number][],
    total: number,
  ): Promise<OrderEntity>;
  abstract findAllOrders(): Promise<OrderEntity[]>;
  abstract findOrdersByUser(userId: string): Promise<OrderEntity>;
  abstract findOrdersBySessionId(sessionId: string): Promise<OrderEntity[]>;
}
