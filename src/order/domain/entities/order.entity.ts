import { OrderStatus } from '../ports/order.port';

export class OrderEntity {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly sessionId: string,
    public readonly total: number,
    public readonly status: OrderStatus,
    public readonly createdAt: string,
    public readonly tableName?: string,
  ) {}
}
