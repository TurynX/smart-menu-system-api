import { OrderEntity } from '../entities/order.entity';

export enum OrderStatus {
  PREPARING = 'preparing',
  DELIVERED = 'delivered',
}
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
  abstract updateOrder(
    orderId: string,
    status: OrderStatus,
  ): Promise<OrderEntity>;
}
